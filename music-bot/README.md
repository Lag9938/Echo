# Echo Music Bot

Worker Node.js separado do app principal que entra nos canais de voz do
Echo como um participante do LiveKit e publica áudio (música). Roda
isolado do processo do `livekit-server`, com limite de CPU/memória próprio
via systemd, pra nunca disputar recursos com a SFU que atende voz/vídeo/
tela de todo mundo.

## Como funciona (resumo)

1. Fica escutando `INSERT` em `messages` via Supabase Realtime.
2. Quando alguém posta `!play <música>` num canal de **voz**, entra na sala
   LiveKit correspondente (`room = channel_id`, mesma convenção que o
   Electron/Edge Function já usam) e publica uma faixa de áudio.
3. `yt-dlp` extrai o áudio, `ffmpeg` decodifica/reamostra pra PCM cru, e o
   `@livekit/rtc-node` publica isso frame a frame na sala.
4. Um contador global (`MAX_CONCURRENT_SESSIONS`) limita quantos canais
   podem ter música tocando ao mesmo tempo — isso é o que garante que o
   pior caso de uso continua previsível em CPU.

## Comandos de chat (dentro de um canal de voz)

| Comando | Efeito |
|---|---|
| `!play <link ou busca>` | Toca agora ou adiciona na fila |
| `!skip` | Pula a faixa atual |
| `!stop` | Limpa a fila e desconecta o bot do canal |
| `!pause` / `!resume` | Pausa/retoma a faixa atual |
| `!volume <0-200>` | Ajusta o volume (100 = normal) |
| `!queue` | Mostra a fila atual |

## Pré-requisitos no servidor (Oracle)

- Node.js 20+
- `ffmpeg` no PATH (`apt install ffmpeg` / `dnf install ffmpeg`)
- `yt-dlp` no PATH (baixe o binário standalone: https://github.com/yt-dlp/yt-dlp — recomendo o binário, não o pacote da distro, que costuma ficar desatualizado e quebrar com mudanças do YouTube)
- Acesso de saída à internet (pra baixar áudio) e ao seu próprio LiveKit

> **Nota sobre `@livekit/rtc-node` em ARM**: o pacote publica binários
> pré-compilados pra `linux-arm64`, então deve funcionar na Ampere A1 sem
> precisar compilar nada — mas vale conferir na primeira instalação
> (`npm install` deve baixar o binário certo sozinho; se der erro de
> binário ausente, é o primeiro lugar a olhar).

## Setup (primeira vez)

```bash
cd music-bot
cp .env.example .env
# preencha LIVEKIT_API_KEY / LIVEKIT_API_SECRET (as mesmas do seu livekit-server
# em produção — não as devkey/secret do modo --dev local) e
# SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (Project Settings > API no Supabase)

npm install

# Cria a conta "Echo Music Bot" (auth + profile) e imprime o BOT_AUTHOR_ID
node scripts/create-bot-account.mjs
# cole o UUID impresso em BOT_AUTHOR_ID no .env
```

Teste local antes de virar serviço:

```bash
npm start
# em outra sessão, poste "!play alguma música" num canal de voz pelo app
# e acompanhe os logs
```

## Rodando como serviço (systemd)

```bash
sudo mkdir -p /opt/echo/music-bot
sudo cp -r music-bot/* /opt/echo/music-bot/
sudo useradd --system --no-create-home echobot
sudo chown -R echobot:echobot /opt/echo/music-bot

sudo cp /opt/echo/music-bot/systemd/echo-music-bot.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now echo-music-bot
sudo systemctl status echo-music-bot
sudo journalctl -u echo-music-bot -f   # logs em tempo real
```

O `CPUQuota=150%` e `MemoryMax=1G` no `.service` já isolam o bot do
`livekit-server` — ajuste conforme achar melhor, mas não recomendo tirar
o limite completamente.

## O bot entra na call e sai logo em seguida / "Sign in to confirm you're not a bot"

O bot agora possui uma **cadeia automática de contingência (0-frame fallback)**:
1. Tenta tocar o link do YouTube com a configuração padrão (cookies + `web_music,mweb`).
2. Se nenhum áudio começar (por bloqueio anti-robô, cookies expirados ou cliente quebrado), tenta automaticamente outro cliente do YouTube (`tv_embedded,android_vr,ios`) **sem usar cookies antigos**.
3. Se o YouTube ainda bloquear, usa o título/autor obtido via `oEmbed` e toca automaticamente a mesma faixa via **SoundCloud**, sem sair da call.

Para evitar que o YouTube quebre o extrator ou exija troca manual de `cookies.txt` toda semana no servidor Oracle:

### 1. Atualização diária automática do `yt-dlp` (systemd timer)

```bash
# Confira o caminho do binário com `which yt-dlp` (por padrão /usr/local/bin/yt-dlp)
sudo cp /opt/echo/music-bot/systemd/echo-ytdlp-update.service /etc/systemd/system/
sudo cp /opt/echo/music-bot/systemd/echo-ytdlp-update.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now echo-ytdlp-update.timer
sudo systemctl list-timers echo-ytdlp-update.timer
```

### 2. Gerador automático de PO Token (`bgutil-ytdlp-pot-provider`) — fim do `cookies.txt` expirado

Rodar o provedor oficial de PO Token junto do bot permite que o `yt-dlp` gere tokens válidos automaticamente na própria VM, sem depender de cookies exportados manualmente do navegador:

```bash
# Exemplo via Docker na mesma VM (ou instale o plugin pip + servidor Node):
docker run --name bgutil-provider -d --restart unless-stopped -p 127.0.0.1:4416:4416 brainicism/bgutil-ytdlp-pot-provider

# Instale o plugin correspondente do yt-dlp no mesmo ambiente que roda o bot:
pip3 install -U bgutil-ytdlp-pot-provider
```

Com o servidor rodando em `127.0.0.1:4416` e o plugin instalado, o `yt-dlp` passa a buscar o PO Token automaticamente em toda execução.

### 3. Alternativas manuais

- **Cookies**: exporte os cookies do youtube.com de uma conta Google **secundária** (extensão "Get cookies.txt LOCALLY", formato Netscape), salve em `/opt/echo/music-bot/cookies.txt` e configure no `.env`: `YTDLP_COOKIES_FILE=/opt/echo/music-bot/cookies.txt`, depois `sudo systemctl restart echo-music-bot`.
- **Argumentos extras**: por exemplo `YTDLP_EXTRA_ARGS=--extractor-args youtube:player_client=tv`.
- **SoundCloud**: links diretos do SoundCloud costumam funcionar sem cookies.

Para rodar os testes: `npm test` dentro de `music-bot/`.

## O que ainda vale testar/validar no primeiro deploy real

Este é um v1 funcional na teoria, mas que eu não consegui rodar de ponta a
ponta neste ambiente (não tenho como instalar bindings nativos do
`@livekit/rtc-node` nem alcançar seu LiveKit/Supabase daqui). Os pontos
mais prováveis de precisar de um ajuste fino na primeira execução real:

- A assinatura exata de `AudioFrame`/`AudioSource`/`TrackPublishOptions`
  no `@livekit/rtc-node` instalado (a API desses pacotes de "agents" muda
  entre versões — vale conferir contra `node_modules/@livekit/rtc-node`
  se algo não bater).
- Se o `yt-dlp` conseguir extrair áudio sem precisar de cookies/proxy
  (o YouTube às vezes exige isso dependendo do IP do servidor).
- Latência/qualidade do pipe `yt-dlp | ffmpeg` em conexões mais lentas —
  pode precisar de um buffer maior antes de começar a tocar.

Me avisa quando testar no servidor e eu ajudo a debugar o que aparecer.
