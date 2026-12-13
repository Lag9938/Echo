/** Ícones do Echo para cada novidade (desenhados no app, iguais em qualquer computador). O emoji em `icon` fica só como reserva. */
export type ChangelogGlyph =
  | 'round' | 'volume' | 'eye' | 'palette' | 'spark' | 'bolt' | 'shield' | 'chat' | 'mic'
  | 'game' | 'screen' | 'up' | 'check' | 'star'

export interface ChangelogItem {
  badge?: string
  title: string
  description: string
  icon: string
  /** Escolha o ícone aqui ao escrever uma novidade nova; sem isso o Echo usa o tipo (NOVO, DESEMPENHO...) */
  glyph?: ChangelogGlyph
}

export interface ReleaseNote {
  version: string
  title: string
  date: string
  tagline: string
  isLatest?: boolean
  highlights: ChangelogItem[]
}

export { APP_CURRENT_VERSION } from './version'

export const CHANGELOG_DATA: ReleaseNote[] = [
  {
    version: '0.74.0',
    title: 'Echo v0.74.0 - Perfil Novo',
    date: '12 de Dezembro de 2026',
    tagline: 'O cartão de perfil ganhou duas colunas com volume, nota e mensagem rápida, as mensagens salvas foram repaginadas e o status ficou mais fácil de ver.',
    isLatest: true,
    highlights: [
      {
        icon: '👀',
        glyph: 'eye',
        badge: 'NOVO',
        title: 'Cartão de Perfil Novo',
        description: 'Ao abrir o perfil de alguém você vê o que a pessoa está fazendo agora, o volume dela, o que vocês têm em comum, sua nota privada e uma mensagem rápida.'
      },
      {
        icon: '💬',
        glyph: 'chat',
        badge: 'MELHORIA',
        title: 'Mensagens Salvas Repaginadas',
        description: 'A janela de mensagens salvas ganhou visual novo e busca mais clara.'
      },
      {
        icon: '🎨',
        glyph: 'palette',
        badge: 'MELHORIA',
        title: 'Status Mais Visível',
        description: 'A bolinha de status no avatar agora tem cor: verde online, amarelo ausente e vermelho não perturbe.'
      },
      {
        icon: '⚡',
        glyph: 'bolt',
        badge: 'DESEMPENHO',
        title: 'Perfil Mais Leve',
        description: 'Os efeitos de vídeo no perfil saíram, deixando o app mais leve.'
      }
    ]
  },
  {
    version: '0.73.0',
    title: 'Echo v0.73.0 - Boas-vindas',
    date: '12 de Dezembro de 2026',
    tagline: 'Espaços podem receber quem chega num canal de boas-vindas, o áudio da tela compartilhada ficou sem eco e as insígnias viraram moedinhas.',
    highlights: [
      {
        icon: '👋',
        glyph: 'chat',
        badge: 'NOVO',
        title: 'Canal de Boas-vindas',
        description: 'Escolha um canal de texto do espaço para anunciar quando alguém novo entra pelo convite. Dá para ligar ao criar o canal ou no estúdio do espaço.'
      },
      {
        icon: '📺',
        glyph: 'screen',
        badge: 'CORREÇÃO',
        title: 'Áudio da Tela Sem Eco',
        description: 'O som da tela compartilhada não leva mais a voz da chamada junto, e a captura do áudio do jogo conecta com mais segurança.'
      },
      {
        icon: '⭐',
        glyph: 'star',
        badge: 'NOVO',
        title: 'Insígnias em Moedinha',
        description: 'As insígnias ao lado do nome agora são as mesmas moedinhas do álbum.'
      },
      {
        icon: '🎨',
        glyph: 'palette',
        badge: 'MELHORIA',
        title: 'Aparência e Novo Canal Repaginados',
        description: 'A aba Aparência mostra uma miniatura do Echo com o tema e a cor que você escolher, e a janela de criar canal ganhou visual novo.'
      }
    ]
  },
  {
    version: '0.72.0',
    title: 'Echo v0.72.0 - Sempre em Dia',
    date: '11 de Dezembro de 2026',
    tagline: 'O Echo já abre atualizado, filtra melhor o barulho do microfone, recupera a qualidade da tela mais rápido e gasta menos memória na bandeja.',
    highlights: [
      {
        icon: '⬆️',
        glyph: 'up',
        badge: 'NOVO',
        title: 'Abre Já Atualizado',
        description: 'Ao abrir, o Echo procura a versão nova e instala antes de entrar. Sem internet ou se demorar, ele abre normalmente.'
      },
      {
        icon: '🎙️',
        glyph: 'mic',
        badge: 'MELHORIA',
        title: 'Supressão de Ruído Mais Forte',
        description: 'A IA do microfone ficou bem melhor em tirar teclado, ventilador e vento, deixando a voz mais limpa.'
      },
      {
        icon: '📺',
        glyph: 'screen',
        badge: 'MELHORIA',
        title: 'Tela Volta à Qualidade Mais Rápido',
        description: 'Quando a internet oscila, a transmissão de tela recupera a resolução bem mais cedo, mesmo com o Echo minimizado.'
      },
      {
        icon: '⚡',
        glyph: 'bolt',
        badge: 'DESEMPENHO',
        title: 'Menos Memória na Bandeja',
        description: 'Fora de chamada, o Echo devolve memória quando fica escondido ou minimizado.'
      },
      {
        icon: '🎨',
        glyph: 'palette',
        badge: 'NOVO',
        title: 'Ajustes e Notificações Repaginados',
        description: 'Áudio e vídeo, teclas de atalho, Windows e notificações ganharam visual novo. O bot de música parado some da lista da sala.'
      }
    ]
  },
  {
    version: '0.71.0',
    title: 'Echo v0.71.0 - Redondinho',
    date: '9 de Dezembro de 2026',
    tagline: 'A cara nova chegou ao resto do app: botões redondos, cartões repaginados, janelas do dia a dia e o estúdio do espaço.',
    highlights: [
      {
        icon: '🔘',
        glyph: 'round',
        badge: 'NOVO',
        title: 'Botões e Barras Redondas',
        description: 'A barra do topo, a lista A galera, o rodapé do perfil, o cartão da sala e o menu do espaço ganharam botões novos.'
      },
      {
        icon: '🔊',
        glyph: 'volume',
        badge: 'NOVO',
        title: 'Volume Direto no Menu',
        description: 'Clique numa pessoa da sala para ajustar o volume ali mesmo, assistir a tela, conversar ou moderar.'
      },
      {
        icon: '👀',
        glyph: 'eye',
        badge: 'NOVO',
        title: 'Veja Quem Está na Call',
        description: 'Passe o mouse num espaço para ver quem está em chamada antes de entrar.'
      },
      {
        icon: '🎨',
        glyph: 'palette',
        badge: 'NOVO',
        title: 'Janelas, Álbum e Estúdio Repaginados',
        description: 'As janelas do dia a dia, a loja, o inventário, o estúdio do espaço e o bot de música ganharam o visual novo.'
      }
    ]
  },
  {
    version: '0.70.0',
    title: 'Echo v0.70.0 - Cara Nova',
    date: '8 de Dezembro de 2026',
    tagline: 'O Echo mudou de visual: morcego novo, telas redesenhadas, sala de voz em roda, álbum de insígnias e avatares de bichos.',
    highlights: [
      {
        icon: '🦇',
        badge: 'NOVO',
        title: 'Morcego Novo e Visual Redesenhado',
        description: 'Logo, ícones, login, tela inicial, chat, conversas privadas e ajustes ganharam um desenho novo, com a mesma cara em todo o app.'
      },
      {
        icon: '🎧',
        badge: 'NOVO',
        title: 'Sala de Voz em Roda',
        description: 'Quem está na chamada senta em volta de uma roda, com a câmera dentro do próprio lugar. Chamar a galera também ganhou janela nova.'
      },
      {
        icon: '🏅',
        badge: 'NOVO',
        title: 'Álbum de Insígnias',
        description: 'Escolha sua insígnia colando uma figurinha no perfil. A coroa de Líder de Espaço agora aparece só para quem é dono de um espaço.'
      },
      {
        icon: '🦊',
        badge: 'NOVO',
        title: 'Avatares de Bichos',
        description: 'Os robôs saíram: agora há morcego, raposa, gato, coruja, sapo, panda, coelho e urso para usar como foto.'
      },
      {
        icon: '📺',
        badge: 'CORREÇÃO',
        title: 'Transmissão que Volta a Ficar Nítida',
        description: 'Quando a qualidade da transmissão cai e fica presa, o Echo tenta recuperar a resolução sozinho. E a foto não some mais enquanto a pessoa fala.'
      }
    ]
  },
  {
    version: '0.62.9',
    title: 'Echo v0.62.9 - Mais Calmo, Mais Leve e Mais Cuidadoso',
    date: '10 de Novembro de 2026',
    tagline: 'Modo Leve automático quando você abre um jogo, convites mais diretos, desfazer ao apagar mensagem e ícones oficiais dos jogos.',
    isLatest: false,
    highlights: [
      {
        icon: '🪶',
        badge: 'DESEMPENHO',
        title: 'Modo Leve Automático em Jogos',
        description: 'Quando você abre um jogo, o Echo pausa fotos animadas, efeitos pesados e desfoques sozinho para guardar cada quadro para a partida.'
      },
      {
        icon: '💌',
        badge: 'MELHORIA',
        title: 'Convites e Novidades Mais Simples',
        description: 'A janela de novidades virou um bilhete leve, e os convites de chamada e espaço trazem seus amigos primeiro com o link compacto logo abaixo.'
      },
      {
        icon: '↩️',
        badge: 'NOVO',
        title: 'Desfazer ao Apagar Mensagem',
        description: 'Apagou uma mensagem sem querer? Agora você tem 6 segundos para clicar em Desfazer antes que ela suma de vez.'
      },
      {
        icon: '🎮',
        badge: 'MELHORIA',
        title: 'Ícones Oficiais dos Jogos e Barra de Transmissão',
        description: 'O status de jogo mostra o ícone real do executável, a lista de membros ficou mais limpa e a transmissão agrupa quem está na sala sem espremer a tela.'
      }
    ]
  },
  {
    version: '0.62.8',
    title: 'Echo v0.62.8 - Quem Fala, Sem Pesar',
    date: '10 de Novembro de 2026',
    tagline: 'O aviso de quem está falando ficou simples e quase não gasta processador.',
    isLatest: false,
    highlights: [
      {
        icon: '🟢',
        badge: 'DESEMPENHO',
        title: 'Anel de Fala Leve',
        description: 'Quem fala ganha só um anel verde que acende e apaga com a voz, na chamada, na lista de canais e no painel flutuante. Sai o brilho, as ondas e as barrinhas animadas.'
      },
      {
        icon: '🖼️',
        badge: 'DESEMPENHO',
        title: 'Fundo do Cartão Parado',
        description: 'O fundo desfocado do cartão na chamada não pisca mais quando você fala, e as fotos animadas ficam paradas no painel flutuante.'
      }
    ]
  },
  {
    version: '0.62.7',
    title: 'Echo v0.62.7 - Voz Sem Chiado e Chamadas Mais Leves',
    date: '8 de Novembro de 2026',
    tagline: 'O portão de ruído se ajusta sozinho ao seu ambiente, você escolhe o tipo de supressão e as chamadas pesam menos no computador.',
    highlights: [
      {
        icon: '🎙️',
        badge: 'MELHORIA',
        title: 'Portão de Ruído Inteligente',
        description: 'Em ambientes barulhentos o Echo sobe o limite do portão sozinho, então ventilador e barulho da rua não abrem mais seu microfone.'
      },
      {
        icon: '🎛️',
        badge: 'NOVO',
        title: 'Escolha a Supressão de Ruído',
        description: 'Nas configurações de áudio, escolha entre IA (RNNoise), o padrão do navegador (voz mais natural) ou nenhuma. Se a IA não carregar, a supressão padrão assume no lugar.'
      },
      {
        icon: '⚡',
        badge: 'DESEMPENHO',
        title: 'Chamadas Mais Leves',
        description: 'Fotos animadas e indicadores de fala gastam menos processador nas chamadas, sem diferença visível.'
      },
      {
        icon: '🎵',
        badge: 'MELHORIA',
        title: 'Músicas de Até 3 Horas',
        description: 'O bot de música agora toca faixas e mixes de até 3 horas.'
      }
    ]
  },
  {
    version: '0.62.6',
    title: 'Echo v0.62.6 - Mais Leve, Mais Estável e Voz Mais Limpa',
    date: '1 de Novembro de 2026',
    tagline: 'O Echo usa menos memória e processador, rola conversas longas sem travar e sua voz chega mais limpa para os amigos.',
    highlights: [
      {
        icon: '⚡',
        badge: 'DESEMPENHO',
        title: 'Conversas Longas Sem Travar',
        description: 'O chat agora só desenha as mensagens que estão na tela. Canais com milhares de mensagens abrem e rolam suaves, e digitar não deixa mais o app lento.'
      },
      {
        icon: '🎮',
        badge: 'DESEMPENHO',
        title: 'Menos Processador Enquanto Você Joga',
        description: 'Acabamos com os picos de processador a cada poucos segundos: a detecção de jogos ficou mais leve e o Echo descansa de verdade quando está atrás do jogo.'
      },
      {
        icon: '🎙️',
        badge: 'MELHORIA',
        title: 'Voz Mais Limpa',
        description: 'Supressão de ruído por IA e portão de ruído ligados por padrão, voz com mais brilho e qualidade maior na transmissão, com proteção contra cortes quando a rede oscila.'
      }
    ]
  },
  {
    version: '0.62.5',
    title: 'Echo v0.62.5 - Encaminhar, Respostas nas DMs e Provador Completo',
    date: '1 de Novembro de 2026',
    tagline: 'Encaminhe mensagens para amigos, grupos e canais, responda e reaja nas conversas privadas e experimente efeitos de perfil na Loja.',
    isLatest: false,
    highlights: [
      {
        icon: '↪️',
        badge: 'NOVO',
        title: 'Encaminhar Mensagens',
        description: 'Encaminhe qualquer mensagem ou mídia para amigos, grupos ou canais de servidores em um clique, com busca rápida, prévia e comentário opcional.'
      },
      {
        icon: '💬',
        badge: 'NOVO',
        title: 'Responder, Reagir e Copiar nas DMs e Grupos',
        description: 'As conversas diretas e em grupo agora trazem resposta com citação clicável até a mensagem original, reações rápidas por mensagem, cópia de texto e seletor de emojis.'
      },
      {
        icon: '✨',
        badge: 'MELHORIA',
        title: 'Efeitos de Perfil Vivos na Loja e no Provador',
        description: 'O painel "Seu visual" agora permite testar e equipar efeitos de perfil e acabamentos de cartão ao vivo, e as amostras na grade exibem prévia nítida em todos os temas.'
      }
    ]
  },
  {
    version: '0.62.4',
    title: 'Echo v0.62.4 - Central de Notificações e Nova Loja',
    date: '26 de Outubro de 2026',
    tagline: 'Central de notificações com histórico e resposta rápida, Loja renovada com provador ao vivo e ajustes nos cartões de membro.',
    isLatest: false,
    highlights: [
      {
        icon: '🔔',
        badge: 'NOVO',
        title: 'Central de Notificações e Resposta Rápida',
        description: 'O ícone de sino no topo agora abre a Central de Notificações com abas para Todas, Menções, Mensagens e Amizades. Os avisos na tela também trazem resposta rápida sem sair de onde você está.'
      },
      {
        icon: '🛍️',
        badge: 'NOVO',
        title: 'Loja Renovada com Provador ao Vivo',
        description: 'A Loja ganhou busca por nome, filtro "Só o que falta", ordenação A–Z e o painel lateral "Seu visual" para experimentar decorações, fontes e cores de nome antes de equipar.'
      },
      {
        icon: '🪪',
        badge: 'CORREÇÃO',
        title: 'Decorações no Cartão de Membro',
        description: 'As molduras de avatar e os efeitos de perfil voltam a aparecer completos sem cortes ao passar o mouse sobre um membro na lista.'
      }
    ]
  },
  {
    version: '0.62.3',
    title: 'Echo v0.62.3 - Mais Leve e Mais Calmo',
    date: '21 de Outubro de 2026',
    tagline: 'O Echo gasta bem menos processador, ganha um visual mais limpo e fontes para o seu nome na Loja.',
    isLatest: false,
    highlights: [
      {
        icon: '⚡',
        badge: 'DESEMPENHO',
        title: 'Bem Menos Processador',
        description: 'Decorações, GIFs de avatar e vídeos da Loja que aparecem várias vezes na tela agora ficam parados e animam quando você passa o mouse, como no Discord. Os destaques (seu perfil, a prévia da Loja) continuam animando. Medido: a Loja passou de 7,7% para cerca de 2% do processador.'
      },
      {
        icon: '🌙',
        badge: 'VISUAL',
        title: 'Visual Mais Calmo',
        description: 'Superfícies sólidas, bordas finas e uma cor de destaque só, no lugar do vidro translúcido. A opção "Efeito de Vidro Fosco" saiu de Aparência: o visual novo vale para todo mundo.'
      },
      {
        icon: '✒️',
        badge: 'NOVO',
        title: 'Fontes para o Seu Nome',
        description: 'A Loja ganhou fontes para o nome: escolha um estilo e ele aparece nas mensagens, na lista de membros e no seu cartão.'
      },
      {
        icon: '🖼️',
        badge: 'MELHORIA',
        title: 'Fotos Mais Leves',
        description: 'Avatar, capa e ícone de espaço são reduzidos ao tamanho que o app mostra antes de enviar, e GIFs animados podem ter até 3 MB. Quem mostra a sua foto gasta menos memória.'
      },
      {
        icon: '📞',
        badge: 'CORREÇÃO',
        title: 'Painel da Chamada Fecha no Clique',
        description: 'Clicar de novo no seu perfil fecha o painel da chamada no rodapé, mesmo com o mouse em cima.'
      }
    ]
  },
  {
    version: '0.62.2',
    title: 'Echo v0.62.2 - Câmeras na Transmissão',
    date: '20 de Outubro de 2026',
    tagline: 'Assista à transmissão e às câmeras ao mesmo tempo, e respostas que levam à mensagem original.',
    highlights: [
      {
        icon: '🎥',
        badge: 'NOVO',
        title: 'Câmeras Durante a Transmissão',
        description: 'Assistindo a uma transmissão, quem está com a câmera ligada aparece numa fileira logo abaixo dela. Clique numa câmera para expandi-la no lugar da transmissão; a transmissão fica na fileira e um clique nela volta.'
      },
      {
        icon: '↩️',
        badge: 'NOVO',
        title: 'Respostas Mais Claras',
        description: 'A resposta a uma mensagem mostra o avatar e o nome de quem foi respondido, e clicar nela leva até a mensagem original.'
      },
      {
        icon: '🖥️',
        badge: 'CORREÇÃO',
        title: 'Transmissão Não Some Mais em Silêncio',
        description: 'Se a janela transmitida fechar ou for trocada (um jogo no navegador pode abrir em outra janela), o Echo avisa o que aconteceu, e um clique no aviso abre a escolha de tela para continuar.'
      }
    ]
  },
  {
    version: '0.62.1',
    title: 'Echo v0.62.1 - Ajustes',
    date: '19 de Outubro de 2026',
    tagline: 'O painel da chamada volta a aparecer em todo lugar e o cartão de perfil fica mais limpo.',
    highlights: [
      {
        icon: '📞',
        badge: 'CORREÇÃO',
        title: 'Painel da Chamada de Volta',
        description: 'O painel flutuante da chamada (quem está na sala, microfone, fone e "Voltar à chamada") volta a aparecer sempre que você está numa chamada e não está olhando para ela, inclusive com a barra de canais aberta.'
      },
      {
        icon: '🪪',
        badge: 'VISUAL',
        title: 'Cartão de Perfil Mais Limpo',
        description: 'O rodapé do cartão de perfil não mostra mais os selos "Fundador do Espaço" e "Echo Pass"; fica só o bloquear, no perfil dos outros.'
      }
    ]
  },
  {
    version: '0.62.0',
    title: 'Echo v0.62.0 - Decorações em Movimento',
    date: '19 de Outubro de 2026',
    tagline: 'O Echo volta a ficar leve, abre na tela de amigos e a loja ganha a Coleção Estações, com decorações e efeitos de perfil em vídeo.',
    highlights: [
      {
        icon: '⚡',
        badge: 'DESEMPENHO',
        title: 'Fim do Travamento com Muitas Decorações',
        description: 'Na v0.61.0, com muitos perfis enfeitados na tela, o controle das animações acabava ocupando o processador inteiro e o Echo ficava lento. Agora ele usa uma fração mínima do processador, com o mesmo movimento. Decorações em vídeo têm limite (só algumas tocam ao mesmo tempo) e o cartão de cada pessoa na chamada ficou sem decoração, para sobrar processador para a voz e a transmissão.'
      },
      {
        icon: '👋',
        badge: 'NOVO',
        title: 'O Echo Abre na Tela de Amigos',
        description: 'Ao abrir o app você já vê quem está online e as suas conversas.'
      },
      {
        icon: '🛍️',
        badge: 'NOVO',
        title: 'Coleção Estações na Loja',
        description: 'Dragão de Fogo, Espírito da Raposa, Anel de Gelo e Sakura Cinematográfico em vídeo, mais Coelha Lunar, Chuva de Sakura, Círculo Arcano, Asas de Cristal, Noite das Abóboras e Geada Cristalina. Quando chega coleção nova, o Echo mostra as novidades no seu próprio avatar ao abrir.'
      },
      {
        icon: '🌸',
        badge: 'NOVO',
        title: 'Efeitos de Perfil em Vídeo',
        description: 'Os efeitos do cartão de perfil agora são vídeos animados, e chega o Jardim de Sakura. Eles só tocam quando o cartão está à vista.'
      },
      {
        icon: '🎙️',
        badge: 'CORREÇÃO',
        title: 'Gravação de Chamada Volta a Funcionar',
        description: 'A gravação de chamada falhava ao começar e deixava recursos de áudio abertos. Agora grava a mistura da chamada e libera tudo ao parar.'
      },
      {
        icon: '🗂️',
        badge: 'AVISO',
        title: 'Decorações Antigas Saíram da Loja',
        description: 'Orbe de Ressonância, Labaredas de Plasma, Coroa Prismática, Visor Tático Neon, Escudo Hexagonal e Raposa Astral não existem mais. Quem usava uma delas fica sem decoração até escolher outra.'
      }
    ]
  },
  {
    version: '0.61.0',
    title: 'Echo v0.61.0 - Mais Leve e Mais Seguro',
    date: '13 de Outubro de 2026',
    tagline: 'O Echo deixa de pesar no computador, a transmissão de tela para de verdade e o Aurora ganha acabamento.',
    highlights: [
      {
        icon: '⚡',
        badge: 'DESEMPENHO',
        title: 'O Echo Parou de Travar o Computador',
        description: 'As animações de enfeite (molduras, brilhos, pulsos) rodavam na velocidade máxima do monitor e chegavam a ocupar dois núcleos do processador. Agora rodam a 30 quadros por segundo, com o mesmo movimento. O medidor de volume da transmissão também ficou mais leve.'
      },
      {
        icon: '🛑',
        badge: 'PRIVACIDADE',
        title: 'Parar a Transmissão Para de Verdade',
        description: 'Quem trocava de janela durante a transmissão e depois clicava em "Parar Transmissão" continuava com a tela antiga no ar. Agora parar encerra tudo o que estava sendo transmitido, e trocar de janela encerra a anterior.'
      },
      {
        icon: '🎙️',
        badge: 'CORREÇÃO',
        title: 'Entrar na Chamada Não Falha Mais em Silêncio',
        description: 'Se o microfone não abrir, você entra só ouvindo e o Echo explica o motivo. Qualquer outra falha ao entrar também mostra o que aconteceu, em vez de só tirar você da sala. A mesma conta em dois lugares não fica mais se derrubando.'
      },
      {
        icon: '🌅',
        badge: 'VISUAL',
        title: 'Acabamento do Aurora',
        description: 'Refinamentos no visual claro e escuro: topo, barra lateral, conversas, chamadas, loja e perfis. A chamada ganhou um painel flutuante, e o aviso que aparece durante a atualização agora tem o visual do Echo.'
      },
      {
        icon: '♿',
        badge: 'NOVO',
        title: 'Acessibilidade',
        description: 'Nova opção de movimento (automático, reduzir ou completo) em Configurações, melhor navegação pelo teclado e contraste revisto na cor de destaque.'
      }
    ]
  },
  {
    version: '0.60.0',
    title: 'Echo v0.60.0 - Aurora',
    date: '11 de Outubro de 2026',
    tagline: 'O Echo de cara nova: visual Aurora, barra lateral redesenhada e envio de arquivos completo.',
    highlights: [
      {
        icon: '🌅',
        badge: 'NOVO VISUAL',
        title: 'Aurora',
        description: 'O Echo ganhou um visual novo, com painéis de vidro, cantos maiores e cores mais acolhedoras, nas versões clara e escura. Topo, conversas, amigos, loja, configurações e chamadas foram redesenhados.'
      },
      {
        icon: '🧭',
        badge: 'NOVO',
        title: 'Barra Lateral Redesenhada',
        description: 'Os canais de voz vêm primeiro e os de texto viraram cartões lado a lado. Passe o mouse sobre o seu nome, no rodapé, para mutar, silenciar ou sair da chamada sem trocar de tela. A barra de canais também pode ser recolhida.'
      },
      {
        icon: '📎',
        badge: 'NOVO',
        title: 'Envio de Arquivos Completo',
        description: 'Envie PDF, documentos, vídeos, ZIP, RAR e outros arquivos de até 25 MB em canais, conversas e grupos. O arquivo aparece em um cartão com nome e tamanho, e você baixa escolhendo onde salvar. Dá para enviar vários de uma vez e arrastar para dentro da conversa.'
      },
      {
        icon: '📅',
        badge: 'MELHORIA',
        title: 'Data nas Conversas',
        description: 'As conversas com amigos e os grupos agora mostram o dia entre as mensagens ("Hoje", "Ontem" ou a data), como já acontecia nos canais.'
      },
      {
        icon: '📌',
        badge: 'MELHORIA',
        title: 'Lista de Conversas em Ordem Fixa',
        description: 'A lista de conversas com amigos fica em ordem alfabética e não muda mais de lugar quando você abre uma conversa.'
      },
      {
        icon: '🚦',
        badge: 'SEGURANÇA',
        title: 'Atualizações Chegam aos Poucos',
        description: 'Cada versão nova chega primeiro a uma parte dos computadores e, se estiver tudo bem, a todos no dia seguinte. Quem quiser antes pode usar "Buscar atualizações" no ícone do Echo ao lado do relógio.'
      }
    ]
  },
  {
    version: '0.53.7',
    title: 'Echo v0.53.7 - Mais Leve em Chamada',
    date: '10 de Outubro de 2026',
    tagline: 'O Echo usa muito menos processador durante as chamadas, principalmente enquanto você joga.',
    highlights: [
      {
        icon: '⚡',
        badge: 'DESEMPENHO',
        title: 'Muito Menos Processador em Chamada',
        description: 'Em chamada, com o Echo atrás de outra janela, o uso de processador caiu de cerca de 80% para cerca de 12% de um núcleo (medido em um computador de teste). A detecção de "estou falando" deixou de forçar o redesenho contínuo da tela.'
      },
      {
        icon: '🖼️',
        badge: 'DESEMPENHO',
        title: 'Imagens Animadas Descansam em Segundo Plano',
        description: 'Avatares, banners e fundos animados (GIF) ficam parados enquanto o Echo está minimizado ou atrás de outra janela, e voltam a animar quando você volta para o app.'
      },
      {
        icon: '🎮',
        badge: 'DESEMPENHO',
        title: 'Detecção de Jogos Mais Leve',
        description: 'O Echo confere se há um jogo aberto a cada 15 segundos, em vez de 5, e sem repetir a consulta. O status "jogando" pode levar alguns segundos a mais para aparecer.'
      },
      {
        icon: '⚙️',
        badge: 'CORREÇÃO',
        title: 'Configurações pela Tela de Amigos',
        description: 'O botão de configurações ao lado do seu nome não funcionava na tela de amigos e conversas. Agora abre normalmente.'
      },
      {
        icon: '📐',
        badge: 'CORREÇÃO',
        title: 'Páginas de Configuração sem Cortes',
        description: 'Em janelas menores, partes das configurações (como a personalização do perfil) apareciam cortadas. Agora a página rola e mostra tudo.'
      },
      {
        icon: '🟢',
        badge: 'CORREÇÃO',
        title: 'Status de Presença pelo Perfil',
        description: 'Escolher o status de presença na tela "Meu Perfil" não mudava nada. Agora ele passa a valer ao salvar, igual ao menu ao lado do seu nome.'
      }
    ]
  },
  {
    version: '0.53.6',
    title: 'Echo v0.53.6 - Atualizações Mais Seguras',
    date: '10 de Outubro de 2026',
    tagline: 'Três proteções novas para que uma atualização com defeito não deixe ninguém sem o Echo.',
    highlights: [
      {
        icon: '🧪',
        badge: 'SEGURANÇA',
        title: 'Toda Versão é Aberta Antes de Ser Publicada',
        description: 'Antes de uma versão chegar até você, o instalador dela é instalado e aberto automaticamente. Se o Echo não abrir ou a tela não carregar, a versão não é publicada.'
      },
      {
        icon: '↩️',
        badge: 'NOVO',
        title: 'Volta Automática para a Versão Anterior',
        description: 'Se uma versão nova não abrir no seu computador, o Echo reinstala a anterior sozinho, avisa o que aconteceu e não tenta instalar a versão com defeito de novo. Passa a valer a partir da próxima atualização depois desta.'
      },
      {
        icon: '🛟',
        badge: 'NOVO',
        title: 'Correção Chega Mesmo com a Tela Quebrada',
        description: 'Instalar uma atualização não depende mais da tela do Echo. Se a tela não carregar, a correção é instalada sozinha; se o aviso de versão nova não aparecer, o Echo pergunta por uma janela do Windows.'
      },
      {
        icon: '🔎',
        badge: 'NOVO',
        title: 'Buscar Atualizações pela Bandeja',
        description: 'O menu do ícone do Echo perto do relógio ganhou "Buscar atualizações". Funciona mesmo que a janela do Echo não abra.'
      }
    ]
  },
  {
    version: '0.53.5',
    title: 'Echo v0.53.5 - Transmissão Sem a Trava de 15 FPS',
    date: '9 de Outubro de 2026',
    tagline: 'As transmissões de tela saíam limitadas a 15 quadros por segundo, qualquer que fosse o FPS escolhido. Agora respeitam o FPS e a qualidade que você escolhe.',
    highlights: [
      {
        icon: '🎬',
        badge: 'CORREÇÃO',
        title: 'Fim da Trava de 15 FPS',
        description: 'Um limite interno de 15 quadros por segundo e 2,5 Mbps estava sendo aplicado a toda transmissão de tela, mesmo com 60 FPS selecionado. Agora a transmissão usa o FPS e a taxa escolhidos. No nosso teste, quem assiste passou de 15 FPS em 720p para cerca de 55 FPS em 1080p.'
      },
      {
        icon: '📶',
        badge: 'AVISO',
        title: 'Transmissões Mais Pesadas na Rede',
        description: 'Com a trava removida, uma transmissão em 1080p a 60 FPS pode usar até 8 Mbps de envio, em vez dos 2,5 Mbps de antes. Se a sua internet de envio for limitada, escolha 720p ou 30 FPS ao transmitir.'
      }
    ]
  },
  {
    version: '0.53.4',
    title: 'Echo v0.53.4 - Números da Origem e Atualização Visível',
    date: '9 de Outubro de 2026',
    tagline: 'O painel de quem assiste passa a mostrar o que acontece no computador de quem transmite, e a atualização do Echo deixa de parecer que o app fechou.',
    highlights: [
      {
        icon: '🔎',
        badge: 'NOVO',
        title: 'Números de Quem Transmite no Seu Painel',
        description: 'Ao assistir a uma transmissão, o painel de estatísticas mostra também quantos quadros o computador de quem transmite captura e envia, qual codificador ele usa e o que está segurando a transmissão lá. Os dois lados precisam estar nesta versão.'
      },
      {
        icon: '🪟',
        badge: 'CORREÇÃO',
        title: 'Echo Volta na Frente Depois de Atualizar',
        description: 'Depois de atualizar, o Echo reabria atrás das outras janelas e parecia que não tinha voltado. Agora ele traz a própria janela para a frente.'
      },
      {
        icon: '⏳',
        badge: 'NOVO',
        title: 'Aviso Durante a Atualização',
        description: 'Enquanto o Echo instala uma atualização aparece um aviso na tela dizendo que ele reabre sozinho. Antes eram vários segundos sem nada aparecendo. Vale a partir da próxima atualização depois desta.'
      }
    ]
  },
  {
    version: '0.53.3',
    title: 'Echo v0.53.3 - Mais Quadros ao Transmitir Jogos',
    date: '5 de Outubro de 2026',
    tagline: 'A transmissão de tela inteira perde bem menos quadros quando um jogo está ocupando a placa de vídeo.',
    highlights: [
      {
        icon: '🎮',
        badge: 'DESEMPENHO',
        title: 'Captura Acelerada da Tela',
        description: 'Com um jogo aberto, a captura de tela inteira ficava esperando a placa de vídeo e a transmissão saía com poucos quadros. Agora os quadros ficam na própria placa, sem essa espera. Nos nossos testes, com a placa ocupada, a captura passou de cerca de 30 a 39 para 44 a 57 quadros por segundo. O ganho varia conforme o computador.'
      },
      {
        icon: '🔧',
        badge: 'NOVO',
        title: 'Chave para Voltar ao Modo Antigo',
        description: 'Na tela de escolher o que transmitir há a opção "Captura acelerada", que vem ligada. Se a sua transmissão sair preta ou com defeito, desmarque, feche e abra o Echo.'
      }
    ]
  },
  {
    version: '0.53.2',
    title: 'Echo v0.53.2 - Diagnóstico das Transmissões',
    date: '4 de Outubro de 2026',
    tagline: 'O Echo passa a dizer por que uma transmissão engasga, para quem assiste e para quem transmite, e ganha prioridade no computador enquanto você transmite.',
    highlights: [
      {
        icon: '🩺',
        badge: 'NOVO',
        title: 'Diagnóstico para Quem Assiste',
        description: 'O painel de estatísticas da transmissão agora diz o que está atrapalhando: a rede, o seu computador ou a própria origem da transmissão. Também mostra se a conexão está indo por UDP ou TCP.'
      },
      {
        icon: '📋',
        badge: 'NOVO',
        title: 'Resumo ao Encerrar a Transmissão',
        description: 'Se a sua transmissão perdeu fluidez, ao encerrar o Echo avisa em que etapa foi (captura da tela, codificação ou internet de envio) e o que fazer.'
      },
      {
        icon: '🚀',
        badge: 'DESEMPENHO',
        title: 'Prioridade Enquanto Você Transmite',
        description: 'Enquanto você transmite a tela, o Echo roda com prioridade acima do normal, para um jogo pesado não tomar todo o processador da captura e da codificação. Ao encerrar, volta ao normal.'
      },
      {
        icon: '📊',
        badge: 'CORREÇÃO',
        title: 'Painel de Quem Assiste Volta a Medir',
        description: 'O painel de estatísticas de quem assiste ficava parado em "medindo…" e não mostrava os números reais. Agora mostra quadros recebidos, perdas e travadas.'
      }
    ]
  },
  {
    version: '0.53.1',
    title: 'Echo v0.53.1 - Menu da Chamada e Transmissões Sem Desperdício',
    date: '4 de Outubro de 2026',
    tagline: 'O menu de quem está na chamada abre inteiro, e a transmissão de tela só é entregue a quem está assistindo.',
    highlights: [
      {
        icon: '🎚️',
        badge: 'CORREÇÃO',
        title: 'Menu do Usuário da Chamada Abre Inteiro',
        description: 'Ao clicar no nome de alguém na chamada pela barra lateral, o menu de volume, perfil e moderação aparecia cortado na borda da barra. Agora ele abre por cima da tela, completo, e fecha ao trocar de tela.'
      },
      {
        icon: '📡',
        badge: 'DESEMPENHO',
        title: 'Transmissão Só para Quem Assiste',
        description: 'Quem estava na chamada sem assistir recebia a transmissão inteira quando alguém começava a transmitir, ou ao entrar numa chamada com transmissão em andamento. Agora a tela e o áudio dela só chegam depois que você abre a transmissão, o que poupa a sua internet e o servidor de voz.'
      }
    ]
  },
  {
    version: '0.53.0',
    title: 'Echo v0.53.0 - Tempo Real Mais Leve e Privado',
    date: '4 de Outubro de 2026',
    tagline: 'As novidades em tempo real passam a vir por canais privados e mais leves, o Echo reabre sozinho depois de atualizar e a barra de conversas volta a aparecer.',
    highlights: [
      {
        icon: '🔒',
        badge: 'SEGURANÇA',
        title: 'Tempo Real Só por Canais Privados',
        description: 'Não lidas, menções, reações, mensagens fixadas, edições e mudanças de membros e cargos agora chegam por avisos enviados pelo próprio servidor em canais privados. Em canais restritos, o texto da mensagem só vai para quem enxerga o canal.'
      },
      {
        icon: '⚡',
        badge: 'DESEMPENHO',
        title: 'Menos Trabalho para o Servidor',
        description: 'O app deixou de pedir ao servidor que conferisse cada mudança de tabela para cada pessoa conectada. O efeito completo aparece quando todos estiverem nesta versão.'
      },
      {
        icon: '🔄',
        badge: 'CORREÇÃO',
        title: 'Echo Reabre Depois de Atualizar',
        description: 'A proteção que reabre o Echo quando o instalador não reabre sozinho não estava funcionando. Agora funciona de verdade. Vale a partir da próxima atualização depois desta.'
      },
      {
        icon: '💬',
        badge: 'CORREÇÃO',
        title: 'Barra de Conversas Volta a Aparecer',
        description: 'Ao ocultar a barra de conversas com uma conversa aberta, o botão para trazê-la de volta sumia em janela de tamanho normal. Agora ele aparece sempre, em conversas diretas e em grupos.'
      },
      {
        icon: '🔔',
        badge: 'AJUSTE',
        title: 'Aviso de Mensagem Direta sem Repetição',
        description: 'A notificação de uma mensagem direta chegava por dois caminhos e podia aparecer em dobro. Agora chega por um só.'
      }
    ]
  },
  {
    version: '0.52.1',
    title: 'Echo v0.52.1 - Chat da Chamada de Volta',
    date: '4 de Outubro de 2026',
    tagline: 'O chat de texto das chamadas voltou a funcionar de verdade: mostra as mensagens da chamada, recebe as dos outros na hora e não some ao reabrir.',
    highlights: [
      {
        icon: '💬',
        badge: 'CORREÇÃO',
        title: 'Chat de Texto da Chamada',
        description: 'O chat da chamada mostrava as mensagens do último canal de texto aberto, não recebia o que os outros escreviam e ficava vazio ao reabrir. Agora ele carrega as mensagens da chamada e recebe as novas em tempo real, incluindo as respostas do bot de música. Para abrir, use o ícone de balão no topo da tela da chamada.'
      },
      {
        icon: '⬇️',
        badge: 'AJUSTE',
        title: 'Chat Abre na Mensagem Mais Nova',
        description: 'O chat da chamada abre rolado até o fim e acompanha as mensagens que chegam, sem puxar de volta quem subiu para ler o histórico.'
      }
    ]
  },
  {
    version: '0.52.0',
    title: 'Echo v0.52.0 - Tópicos e Transmissões Mais Fluidas',
    date: '4 de Outubro de 2026',
    tagline: 'Responda em tópico sem encher o canal, veja os números reais da transmissão e assista com a imagem mais estável e mais nítida. O Echo também pesa menos enquanto você joga.',
    highlights: [
      {
        icon: '🧵',
        badge: 'NOVIDADE',
        title: 'Respostas em Tópico',
        description: 'Passe o mouse numa mensagem e clique em "Responder em tópico": a conversa segue num painel ao lado, e o canal mostra só "3 respostas". Quem participa do tópico é avisado das respostas novas; o resto do canal não é incomodado.'
      },
      {
        icon: '📊',
        badge: 'TRANSMISSÃO',
        title: 'Estatísticas Reais',
        description: 'O painel de estatísticas agora mostra o que está de fato acontecendo: quadros capturados, enviados e recebidos, bitrate, codec, o que está limitando a qualidade e, para quem assiste, quadros descartados e travadas.'
      },
      {
        icon: '🎬',
        badge: 'TRANSMISSÃO',
        title: 'Imagem Mais Estável e Mais Nítida',
        description: 'Quem assiste escolhe a fluidez no painel da transmissão (Rápida, Equilibrada ou Suave) para a imagem não travar quando a internet oscila. O bitrate subiu para até 8 Mbps em 1080p a 60 FPS, e os 60 FPS continuam reservados a jogos e telas inteiras.'
      },
      {
        icon: '🎮',
        badge: 'DESEMPENHO',
        title: 'Mais Leve Enquanto Você Joga',
        description: 'Com o Echo minimizado ou sem foco, brilhos e equalizadores decorativos param de usar a placa de vídeo. O indicador de quem está falando e as transmissões continuam normais.'
      },
      {
        icon: '🪟',
        badge: 'CORREÇÃO',
        title: 'Controles da Transmissão em Janela Pequena',
        description: 'Com o app em meia tela, o botão de fechar a transmissão saía para fora da barra. Agora a barra encolhe junto com a janela e os botões ficam sempre à vista.'
      }
    ]
  },
  {
    version: '0.51.3',
    title: 'Echo v0.51.3 - Presença Mais Fiel e Casa Arrumada por Dentro',
    date: '4 de Outubro de 2026',
    tagline: 'Sua foto não some mais da presença, o modo invisível esconde de verdade o status e o jogo, e os avisos do login estão em português. Por dentro, o app foi reorganizado e ganhou muito mais testes.',
    highlights: [
      {
        icon: '🟢',
        badge: 'PRESENÇA',
        title: 'Presença Sempre Completa',
        description: 'Em alguns momentos (ao abrir um jogo, por exemplo) sua foto deixava de ir junto com a presença. Agora todo aviso de presença leva o pacote completo: foto, status, jogo e cosméticos.'
      },
      {
        icon: '🕶️',
        badge: 'PRIVACIDADE',
        title: 'Invisível de Verdade',
        description: 'No modo invisível, o status personalizado e o jogo em andamento não são mais publicados em nenhuma situação.'
      },
      {
        icon: '🔑',
        badge: 'LOGIN',
        title: 'Avisos do Login em Português',
        description: 'Erros ao entrar ou criar conta agora aparecem em português claro, como "E-mail ou senha incorretos", em vez do texto em inglês do servidor.'
      },
      {
        icon: '🧰',
        badge: 'POR DENTRO',
        title: 'App Reorganizado e Mais Testado',
        description: 'Atalhos globais, atualização automática, convites, notificações, mensagens diretas e preferências de áudio foram separados em partes menores, cada uma com seus testes. Não muda nada no uso, mas deixa o Echo mais estável a cada versão.'
      }
    ]
  },
  {
    version: '0.51.2',
    title: 'Echo v0.51.2 - Chat Firme, Recuperar Conta e Bot com a Sua Cara',
    date: '3 de Outubro de 2026',
    tagline: 'O chat parou de tremer, a tela de login ganhou "Esqueci minha senha" e o bot de música tem cartão próprio na chamada, com o ícone que você escolher.',
    highlights: [
      {
        icon: '💬',
        badge: 'CORREÇÃO',
        title: 'Chat Sem Tremer',
        description: 'As barrinhas animadas ao lado dos nomes faziam cada mensagem crescer e encolher uma fração de pixel sem parar, e a conversa inteira subia e descia. A animação foi refeita e o chat ficou parado.'
      },
      {
        icon: '🔑',
        badge: 'CONTA',
        title: 'Esqueci Minha Senha',
        description: 'Na tela de login, peça um link de recuperação pelo seu e-mail. O link abre uma página do Echo para criar a senha nova; depois é só voltar ao app e entrar.'
      },
      {
        icon: '🎵',
        badge: 'BOT DE MÚSICA',
        title: 'Cartão do Bot na Chamada',
        description: 'O bot de música aparece com um cartão próprio: mostra o que está tocando e tem pausar, pular e volume à mão. Você também escolhe o ícone dele (vale só para você).'
      },
      {
        icon: '🎙️',
        badge: 'AJUSTE',
        title: 'Teste de Microfone Mais Claro',
        description: 'O selo do teste de microfone agora diz "TESTE ATIVO", porque nada é transmitido para outras pessoas durante o teste.'
      }
    ]
  },
  {
    version: '0.51.1',
    title: 'Echo v0.51.1 - Volume do Bot Só Seu e 60 FPS em Qualquer Jogo',
    date: '3 de Outubro de 2026',
    tagline: 'Cada pessoa escolhe o próprio volume do bot de música, a transmissão reconhece muito mais jogos para liberar os 60 FPS, e o visual Cyber Frosted Glass chegou a mais telas.',
    highlights: [
      {
        icon: '🎵',
        badge: 'BOT DE MÚSICA',
        title: 'Volume do Bot Individual',
        description: 'O controle de volume no painel do bot agora vale só para você: abaixar ou silenciar a música não muda o que as outras pessoas da chamada ouvem. O volume escolhido fica salvo para as próximas chamadas.'
      },
      {
        icon: '🎮',
        badge: 'TRANSMISSÃO',
        title: '60 FPS em Qualquer Jogo',
        description: 'Antes só uma lista fixa de jogos liberava os 60 FPS ao transmitir uma janela. Agora o Echo reconhece jogos instalados pela Steam, Epic, GOG, Riot, Xbox, Ubisoft, EA e Rockstar, mesmo os que não estão na lista.'
      },
      {
        icon: '⌨️',
        badge: 'CORREÇÃO',
        title: 'Aviso de Atalho Sem Loop',
        description: 'Quando uma tecla de atalho já estava em uso por outro programa, o aviso aparecia sem parar e não adiantava fechar. Agora ele aparece uma única vez.'
      },
      {
        icon: '✨',
        badge: 'VISUAL',
        title: 'Novo Visual em Mais Telas',
        description: 'Indicadores de status com símbolos próprios do Echo, chat, mensagens de voz, tela de perfil e o teste de microfone ganharam o acabamento Cyber Frosted Glass.'
      }
    ]
  },
  {
    version: '0.51.0',
    title: 'Echo v0.51.0 - Suas Conversas Só Suas',
    date: '1 de Outubro de 2026',
    tagline: 'Uma revisão completa de segurança: mensagens, ligações e avisos agora passam por canais privados conferidos pelo servidor, e pagamentos e anexos ficaram mais protegidos.',
    highlights: [
      {
        icon: '🔒',
        badge: 'PRIVACIDADE',
        title: 'Conversas em Canais Privados',
        description: 'Avisos de DMs, grupos, pedidos de amizade e mensagens dos canais agora são enviados pelo próprio servidor, só para quem pode ver. Ninguém de fora consegue mais escutar nem se passar por outra pessoa nesses avisos.'
      },
      {
        icon: '📞',
        badge: 'SEGURANÇA',
        title: 'Ligações Só Entre Amigos',
        description: 'Os convites de ligação e o aviso de "digitando" passam a ser conferidos pelo servidor: só dá para ligar para quem é seu amigo e não te bloqueou.'
      },
      {
        icon: '📎',
        badge: 'ANEXOS',
        title: 'Anexos Mais Protegidos',
        description: 'Cada arquivo só pode ser enviado no lugar certo (sua DM, um canal em que você pode escrever, seu perfil), com limite de 25 MB e tipos de arquivo conferidos. Apagar uma mensagem na DM agora também funciona de verdade.'
      },
      {
        icon: '💳',
        badge: 'ECHO PRO',
        title: 'Pagamento do Pro Mais Seguro',
        description: 'O preço e a validade do Echo Pro agora são conferidos só pelo servidor, e seus dados de cobrança ficam guardados separados do perfil.'
      }
    ]
  },
  {
    version: '0.50.1',
    title: 'Echo v0.50.1 - Atualizar com um Clique e Bot de Música Sempre de Pé',
    date: '28 de Setembro de 2026',
    tagline: 'O botão "Reiniciar para atualizar" voltou a funcionar em qualquer tela, e o bot de música não fica mais "surdo" quando a conexão com o servidor cai.',
    highlights: [
      {
        icon: '🔄',
        badge: 'CORREÇÃO',
        title: '"Reiniciar para atualizar" Voltou a Funcionar',
        description: 'O aviso de nova versão ficava por baixo da barra superior, que é a área de arrastar a janela, e o clique no botão movia a janela em vez de atualizar. Agora o aviso flutua logo abaixo da barra, com o botão sempre clicável e sem cobrir os botões de minimizar e fechar.'
      },
      {
        icon: '🎵',
        badge: 'BOT DE MÚSICA',
        title: 'Bot de Música Não Fica Mais Mudo',
        description: 'Quando a conexão do bot com o servidor caía, ele continuava ligado mas parava de ouvir os pedidos de música, sem avisar ninguém. Agora ele se reconecta sozinho e, se não conseguir em alguns minutos, reinicia automaticamente.'
      }
    ]
  },
  {
    version: '0.50.0',
    title: 'Echo v0.50.0 - O Grande Redesign Cyber Frosted Glass',
    date: '27 de Setembro de 2026',
    tagline: 'Uma nova era visual para o Echo: acabamento translúcido Cyber Frosted Glass em todo o ecossistema, novo dock de voz com ping destacado ao lado de sair, e a liberdade de escolher entre o novo layout e o clássico.',
    highlights: [
      {
        icon: '✨',
        badge: 'DESIGN SYSTEM',
        title: 'Cyber Frosted Glass em Todo o App',
        description: 'Visual moderno com efeito de vidro jateado translúcido, desfoque dinâmico e reflexos sutis em todas as áreas principais: canais, cabeçalhos, chat flutuante, lista de membros, loja, amigos, configurações, favoritos e popovers.'
      },
      {
        icon: '🎙️',
        badge: 'CHAMADA & VOZ',
        title: 'Dock de Voz Renovado com Latência em Destaque',
        description: 'O gráfico e indicador de ping/latência em tempo real agora ficam posicionados diretamente ao lado do botão de sair da chamada, proporcionando leitura rápida da conexão. O botão de gravar chamada foi removido do painel principal para um design mais limpo.'
      },
      {
        icon: '🎛️',
        badge: 'PREFERÊNCIAS',
        title: 'Seletor de Layout: Glass ou Clássico',
        description: 'Você decide como prefere o Echo! Em Configurações > Aparência, você pode alternar livremente entre o novo visual Cyber Frosted Glass e o layout Clássico tradicional com apenas um clique.'
      },
      {
        icon: '👤',
        badge: 'PERFIL & MEMBROS',
        title: 'Banners Corrigidos & Novo Popover de Membro',
        description: 'Correção na exibição de banners personalizados e presets nos perfis. O card flutuante de membros ganhou design glass com visualização enriquecida de tags de clã, insígnias, efeitos e status de jogo.'
      },
      {
        icon: '⚡',
        badge: 'DESEMPENHO',
        title: 'Modo Desempenho e Tema Claro Aperfeiçoados',
        description: 'Total compatibilidade com o Modo Desempenho (Opaco), garantindo máxima taxa de quadros e fluidez em qualquer computador ao desativar efeitos pesados de desfoque sem perder a usabilidade.'
      }
    ]
  },
  {
    version: '0.40.3',
    title: 'Echo v0.40.3 - Chat Estável, Atalhos Livres e Menos Bugs',
    date: '27 de Setembro de 2026',
    tagline: 'O chat parava de tremer quando a barra superior flutuava por cima do conteúdo, os atalhos de teclado agora respeitam a tecla exata que você escolhe, e a detecção de jogo parou de se enganar com o título de outras janelas.',
    highlights: [
      {
        icon: '🩹',
        badge: 'CORREÇÃO',
        title: 'Chat Parava de Tremer',
        description: 'A barra superior, quando não fixada, empurrava o chat inteiro 52px pra cima ou pra baixo cada vez que aparecia ou sumia sobre o cursor. Agora ela sempre flutua por cima sem empurrar nada. Também corrigidos: o cartão de convite pulava de tamanho ao carregar, e imagens no chat "estouravam" de repente pro tamanho real.'
      },
      {
        icon: '⌨️',
        badge: 'CORREÇÃO',
        title: 'Atalhos de Teclado com Liberdade Total',
        description: 'Escolher uma tecla sozinha (sem Ctrl/Alt/Shift) virava "Alt+tecla" escondido, sem pedir permissão. Agora grava exatamente a tecla que você aperta. Também passou a avisar quando o Windows recusa registrar um atalho (ex.: já em uso por outro programa) — antes ficava "salvo" sem funcionar, sem nenhum aviso.'
      },
      {
        icon: '🎮',
        badge: 'CORREÇÃO',
        title: 'Detecção de Jogo Mais Confiável',
        description: '"Jogando X" podia aparecer sem o jogo estar aberto: bastava alguma janela do sistema (uma aba do navegador, um vídeo) ter o nome do jogo no título. Agora só conta o processo de verdade rodando.'
      },
      {
        icon: '🎨',
        badge: 'VISUAL',
        title: 'Ícone do League of Legends e Barra da Chamada',
        description: 'Ícone oficial do LoL nas pílulas de atividade. A barra de controles da chamada (mic, fone, câmera, tela, etc.) ganhou um novo agrupamento visual, com a qualidade da conexão ao lado do botão de sair.'
      },
      {
        icon: '🧹',
        badge: 'MELHORIA',
        title: 'Configurações Mais Limpas',
        description: 'Removida a função "Mini Overlay de Voz Gamer", que estava duplicada em três abas diferentes das configurações.'
      }
    ]
  },
  {
    version: '0.40.2',
    title: 'Echo v0.40.2 - Segurança dos Cargos e Atualização Mais Confiável',
    date: '27 de Setembro de 2026',
    tagline: 'Uma falha de segurança nos cargos foi corrigida, o portão de ruído ficou mais estável, e a atualização volta a abrir o Echo mesmo quando o instalador demora.',
    highlights: [
      {
        icon: '🛡️',
        badge: 'SEGURANÇA',
        title: 'Cargos Só Concedem o que Quem Concede Já Tem',
        description: 'Corrigidas falhas que deixavam reordenar cargos pular a hierarquia, o dono e membros de espaços privados vazarem, e a posse do espaço mudar por outro caminho além da transferência oficial.'
      },
      {
        icon: '🎙️',
        badge: 'CORREÇÃO',
        title: 'Portão de Ruído Mais Estável',
        description: 'Parou de fechar no meio da frase; o microfone estéreo não perde mais o canal direito, e a configuração muda de novo o microfone é reaplicada.'
      },
      {
        icon: '🔄',
        badge: 'CORREÇÃO',
        title: 'Atualização Sempre Reabre o Echo',
        description: 'O vigia que reabre o app após instalar agora abre mesmo se o instalador demorar além do prazo, e passou a rodar de um jeito que o antivírus não bloqueia.'
      }
    ]
  },
  {
    version: '0.40.1',
    title: 'Echo v0.40.1 - Voz Mais Alta, Cartões Novos e App Mais Leve',
    date: '27 de Setembro de 2026',
    tagline: 'O volume acima de 100% agora funciona de verdade, a chamada ganhou cartões novos e o app faz bem menos requisições ao servidor.',
    highlights: [
      {
        icon: '🔊',
        badge: 'CORREÇÃO',
        title: 'Volume Acima de 100% Funciona',
        description: 'Ao aumentar o volume de alguém até 200%, a voz ficava igual ao normal. Agora o som é amplificado de verdade, com um limitador suave para não estalar.'
      },
      {
        icon: '🎭',
        badge: 'VISUAL',
        title: 'Cartões da Chamada em Palco',
        description: 'Cada pessoa aparece num cartão com a própria foto desfocada ao fundo, nome e estado (mutado, ao vivo) num rótulo discreto, e contorno na cor do tema para quem está falando.'
      },
      {
        icon: '🧭',
        badge: 'VISUAL',
        title: 'Barra Superior com Nome do Espaço',
        description: 'O espaço selecionado mostra o nome ao lado do ícone e, durante uma chamada, uma pílula leva de volta a ela com um clique. Fotos de perfil do chat, do cartão de perfil e das abas de transmissão ficaram 100% redondas.'
      },
      {
        icon: '👥',
        badge: 'CORREÇÃO',
        title: 'Grupos de Conversa Voltam a Funcionar',
        description: 'Uma regra de segurança do banco entrava em loop e impedia criar e listar grupos. Foi corrigida, e o criador vê o grupo assim que o cria.'
      },
      {
        icon: '⚡',
        badge: 'MELHORIA',
        title: 'Menos Requisições ao Servidor',
        description: 'Amigos, grupos e membros do espaço deixaram de ser relidos a cada minuto: agora só a cada 5 minutos com a janela visível e ao voltar para o app. O uso de dados e de logs cai bastante.'
      },
      {
        icon: '🎵',
        badge: 'MELHORIA',
        title: 'Bot de Música Começa Mais Rápido',
        description: 'A música passa a tocar em cerca de 5 segundos, em vez de 10 a 15: o bot pula a espera do anúncio do YouTube e busca o áudio em paralelo com o título.'
      }
    ]
  },
  {
    version: '0.40.0',
    title: 'Echo v0.40.0 - Chamadas e Chat Renovados',
    date: '26 de Setembro de 2026',
    tagline: 'A lista de chamada, o topo e a barra da transmissão, o chat de texto e o mini player do bot de música ganharam um visual novo, com a qualidade da conexão medida de verdade.',
    highlights: [
      {
        icon: '📶',
        badge: 'NOVO',
        title: 'Qualidade da Conexão de Verdade',
        description: 'O topo da chamada mostra o tempo desde que você entrou, quantas pessoas estão e um indicador Boa/Instável/Ruim com o ping medido pela conexão real (latência, jitter e perda de pacotes ao passar o mouse).'
      },
      {
        icon: '🎙️',
        badge: 'VISUAL',
        title: 'Barra da Transmissão Mais Limpa',
        description: 'Avatares compactos que mostram o nome só de quem fala, onda na cor do tema ao falar, selos discretos para mutado e transmitindo, e Grade / Mini Player num controle só.'
      },
      {
        icon: '📞',
        badge: 'VISUAL',
        title: 'Lista de Chamada Redesenhada',
        description: 'Fotos de perfil sempre redondas, indicador de chamada ativa mais discreto, botão de assistir que revela o texto ao passar o mouse e o bot de música com mini player (tocar, pausar e pular) direto na lista.'
      },
      {
        icon: '💬',
        badge: 'NOVO',
        title: 'Chat de Texto Novo',
        description: 'Campo de mensagem flutuante, faixa com quem está na chamada (com botão para entrar) e avisos discretos quando alguém entra, sai ou o bot troca de música.'
      },
      {
        icon: '🖼️',
        badge: 'CORREÇÃO',
        title: 'Foto de Perfil Salva na Hora',
        description: 'Ao trocar a foto ela é salva imediatamente e aparece para os outros sem precisar clicar em salvar; se falhar, a foto anterior volta com um aviso.'
      }
    ]
  },
  {
    version: '0.39.1',
    title: 'Echo v0.39.1 - Moderação de Voz Segura',
    date: '26 de Setembro de 2026',
    tagline: 'Silenciar, mover e tirar alguém da chamada agora é conferido no servidor: só quem tem o cargo certo, acima do alvo na hierarquia, consegue.',
    highlights: [
      {
        icon: '🛡️',
        badge: 'SEGURANÇA',
        title: 'Só Quem Pode Modera a Chamada',
        description: 'Antes, os comandos de moderação de voz saíam do próprio app e qualquer pessoa na chamada conseguia silenciar, mover ou derrubar outra. Agora o servidor confere o cargo (Silenciar, Desconectar ou Mover Membros) e a hierarquia antes de executar, e o dono do espaço nunca pode ser alvo.'
      },
      {
        icon: '⚠️',
        badge: 'MELHORIA',
        title: 'Avisos Claros na Moderação',
        description: 'Se a ação for recusada, a tela de áudio do membro avisa o motivo em vez de fingir que deu certo.'
      }
    ]
  },
  {
    version: '0.39.0',
    title: 'Echo v0.39.0 - Cargos no Estilo Discord, Portão de Ruído & Áudio do Membro Renovado',
    date: '26 de Setembro de 2026',
    tagline: 'Os cargos do espaço agora têm permissões e hierarquia que o servidor realmente respeita, o microfone ganhou um portão de ruído e a tela de áudio de cada membro ficou mais simples de usar.',
    highlights: [
      {
        icon: '🏷️',
        badge: 'NOVIDADE',
        title: 'Cargos com Permissões e Hierarquia de Verdade',
        description: 'Cada espaço tem um cargo @everyone, e os cargos somam permissões (expulsar, gerenciar canais, cargos, mensagens, convites, voz e outras). Quem tem "Gerenciar Cargos" dá e tira cargos abaixo do seu, e ninguém concede uma permissão que não tem. Tudo isso é conferido no servidor, não só na tela.'
      },
      {
        icon: '🎛️',
        badge: 'NOVIDADE',
        title: 'Nova Tela para Gerenciar Cargos',
        description: 'Em Configurações do Espaço, crie, edite, reordene e apague cargos, escolha as permissões e defina quais aparecem separados na lista de membros. Canais privados passam a ser liberados por cargo.'
      },
      {
        icon: '🎙️',
        badge: 'NOVIDADE',
        title: 'Portão de Ruído do Microfone',
        description: 'Em Configurações > Voz, o portão de ruído corta o som do microfone quando você não está falando. O filtro de ruído por IA agora só é carregado quando está ligado, deixando a entrada na chamada mais leve.'
      },
      {
        icon: '🎧',
        badge: 'MELHORIA',
        title: 'Áudio do Membro Mais Simples',
        description: 'A tela de volume de cada pessoa na chamada foi refeita, com ícones no lugar de emojis e o visual do seu tema: volume com atalhos, posição no fone com explicação e moderação recolhida. Só você ouve esses ajustes.'
      },
      {
        icon: '🔇',
        badge: 'CORREÇÃO',
        title: 'Quem Ensurdeceu Aparece Igual para Todos',
        description: 'Antes, quem estava na chamada via só o microfone cortado de quem ensurdeceu, enquanto quem estava fora via o fone cortado. Agora todos veem o mesmo estado.'
      },
      {
        icon: '✉️',
        badge: 'MELHORIA',
        title: 'Aviso Quando Você Não Pode Enviar Mensagens',
        description: 'Se os seus cargos não permitem enviar mensagens no espaço, o campo de mensagem mostra isso em vez de falhar ao enviar.'
      }
    ]
  },
  {
    version: '0.38.2',
    title: 'Echo v0.38.2 - Cargos do Espaço Funcionando & Transferência de Posse',
    date: '26 de Setembro de 2026',
    tagline: 'Dar e tirar cargos dos membros voltou a funcionar, o Echo avisa quando o servidor recusa uma mudança em vez de fingir que deu certo, e transferir a posse do espaço agora funciona de verdade.',
    highlights: [
      {
        icon: '🏷️',
        badge: 'CORREÇÃO',
        title: 'Cargos do Espaço Voltam a Funcionar',
        description: 'Desde a versão 0.35.2, dar um cargo (como Moderador) a um membro não gravava nada. Agora o cargo é atribuído e removido corretamente, e só o dono do espaço pode fazer isso.'
      },
      {
        icon: '⚠️',
        badge: 'CORREÇÃO',
        title: 'Avisos Honestos ao Mudar Cargos',
        description: 'Se o servidor recusar a mudança, o Echo desfaz na tela e mostra o motivo, em vez de mostrar "Cargo atualizado" sem ter mudado nada.'
      },
      {
        icon: '👑',
        badge: 'CORREÇÃO',
        title: 'Transferir a Posse do Espaço',
        description: 'A transferência de posse para outro membro agora funciona, de uma vez só: o novo dono assume e você vira membro. O antigo botão "Cargo Básico: Moderador" saiu, porque Moderador é um dos Cargos do Espaço.'
      }
    ]
  },
  {
    version: '0.38.1',
    title: 'Echo v0.38.1 - Volume do Bot em Tempo Real & Atualização que Reabre o Echo',
    date: '26 de Setembro de 2026',
    tagline: 'O volume do Bot de Música agora acompanha o controle na hora, com ajuste de 1 em 1%, e depois de atualizar o Echo garante que o app volte a abrir sozinho.',
    highlights: [
      {
        icon: '🔊',
        badge: 'MELHORIA',
        title: 'Volume do Bot em Tempo Real',
        description: 'Ao arrastar o volume do Bot de Música, a mudança acontece na hora, sem esperar você soltar o controle e sem mensagens no chat. O ajuste agora é de 1 em 1% (antes era de 5 em 5).'
      },
      {
        icon: '🔄',
        badge: 'CORREÇÃO',
        title: 'O Echo Volta a Abrir Depois de Atualizar',
        description: 'Ao atualizar pelo botão de reiniciar, se o Echo não reabrir sozinho depois da instalação, ele agora é aberto automaticamente.'
      },
      {
        icon: '👋',
        badge: 'MELHORIA',
        title: 'Bot Sai Quando Todo Mundo Sai da Chamada',
        description: 'Se ninguém ficar na chamada por 1 minuto, o Bot de Música para de tocar e sai do canal, em vez de continuar tocando para uma sala vazia.'
      },
      {
        icon: '⏱️',
        badge: 'MELHORIA',
        title: 'Progresso da Música Completo',
        description: 'A barra de progresso do Bot de Música agora mostra também a duração total da música, e o botão "tocar agora" na fila toca a música escolhida na hora.'
      }
    ]
  },
  {
    version: '0.38.0',
    title: 'Echo v0.38.0 - Bot de Música com Fila & Chat Sem Sobreposição',
    date: '26 de Setembro de 2026',
    tagline: 'O painel do Bot de Música foi refeito com fila, progresso ao vivo e controle de qual música toca a seguir, o chat de texto não deixa mais mensagens se sobrepondo e os canais abrem mais rápido.',
    highlights: [
      {
        icon: '🎵',
        badge: 'NOVIDADE',
        title: 'Bot de Música com Fila e Progresso ao Vivo',
        description: 'O painel do bot mostra o que está tocando com o tempo decorrido, a fila e as músicas recentes. Em cada música da fila você pode tocar agora, colocar como a próxima ou remover, e também limpar a fila toda. O painel segue o visual e os temas do app.'
      },
      {
        icon: '🖱️',
        badge: 'MELHORIA',
        title: 'Um Só Lugar para Controlar o Bot',
        description: 'Clicar no card do bot na chamada agora abre o painel do Bot de Música, em vez da tela de participante comum (posição 3D, moderação).'
      },
      {
        icon: '💬',
        badge: 'CORREÇÃO',
        title: 'Mensagens Não se Sobrepõem Mais',
        description: 'Imagens, reações e links que cresciam depois de carregar faziam as mensagens seguintes ficarem por cima. As mensagens agora seguem o fluxo normal da página, então isso não acontece mais.'
      },
      {
        icon: '⚡',
        badge: 'MELHORIA',
        title: 'Canais Abrem Mais Rápido',
        description: 'Ao abrir um espaço, o Echo já busca em segundo plano as mensagens dos primeiros canais de texto dele, e mostra um esqueleto enquanto carrega, em vez de uma tela vazia. Também deixou de refazer a conexão do canal sem necessidade.'
      },
      {
        icon: '👥',
        badge: 'CORREÇÃO',
        title: 'Nomes dos Membros por Inteiro',
        description: 'Os nomes na lista de membros não ficam mais cortados.'
      }
    ]
  },
  {
    version: '0.37.0',
    title: 'Echo v0.37.0 - Convites de Verdade & Servidores Realmente Privados',
    date: '25 de Setembro de 2026',
    tagline: 'Só entra no seu espaço quem recebe o seu convite: links com código, validade, revogação e proteção contra entrada não autorizada em servidores e chamadas de voz.',
    highlights: [
      {
        icon: '🔑',
        badge: 'NOVIDADE',
        title: 'Convites com Código, Validade e Revogação',
        description: 'Os links de convite agora usam um código próprio. O dono gera links que nunca expiram, os demais membros geram links de 7 dias, e o dono pode revogar todos os links de uma vez em Configurações do Espaço > Convites.'
      },
      {
        icon: '🔒',
        badge: 'SEGURANÇA',
        title: 'Servidores Realmente Privados',
        description: 'Antes, quem soubesse o identificador de um servidor conseguia entrar nele. Agora a entrada só acontece por um convite válido, e a lista de servidores só é visível para os membros. Links antigos deixam de valer para quem ainda não é membro: peça um novo link.'
      },
      {
        icon: '🎧',
        badge: 'SEGURANÇA',
        title: 'Chamadas de Voz Só para Membros',
        description: 'O acesso às chamadas de voz passou a ser conferido no servidor: só entra quem é membro do espaço (e tem acesso ao canal, se for privado).'
      },
      {
        icon: '🚪',
        badge: 'CORREÇÃO',
        title: 'Sair de Espaços e Auditoria Protegida',
        description: 'Qualquer membro agora consegue sair de um espaço, e o registro de auditoria de cada espaço só pode ser lido e escrito por seus próprios membros.'
      }
    ]
  },
  {
    version: '0.36.1',
    title: 'Echo v0.36.1 - Presença Estável, Câmera em Tela Grande & Chamadas Mais Leves',
    date: '24 de Setembro de 2026',
    tagline: 'Amigos que sumiam da lista da chamada e o jogo que não aparecia foram corrigidos, a câmera agora ocupa o card inteiro e as chamadas de vídeo consomem menos banda e se recuperam melhor de quedas de rede.',
    highlights: [
      {
        icon: '🟢',
        badge: 'CORREÇÃO',
        title: 'Presença Estável: Chamada e Jogos Não Somem Mais',
        description: 'Corrigido um limite do Realtime que fechava o canal de presença e fazia participantes sumirem da lista da chamada e o "Jogando VALORANT" não aparecer para os amigos. Todos precisam estar na 0.36.1 para a correção valer para si.'
      },
      {
        icon: '📹',
        badge: 'MELHORIA',
        title: 'Câmera em Tela Grande',
        description: 'A câmera agora preenche o card do participante em formato 16:9, em vez de uma miniatura, e a qualidade se ajusta ao número de pessoas na chamada.'
      },
      {
        icon: '🌐',
        badge: 'OTIMIZAÇÃO',
        title: 'Chamadas de Vídeo Mais Leves',
        description: 'As câmeras pausam quando você está assistindo uma transmissão, em outro canal ou com a janela minimizada, e quem transmite deixa de enviar vídeo que ninguém está recebendo, reduzindo o consumo de banda.'
      },
      {
        icon: '📶',
        badge: 'REDE',
        title: 'Reconexão Mais Clara e Câmera Automática',
        description: 'Ao oscilar a rede a barra lateral mostra "Reconectando...", e, se a conexão cair de vez, sua câmera liga sozinha ao voltar para a chamada. A transmissão de tela precisa ser iniciada de novo.'
      }
    ]
  },
  {
    version: '0.36.0',
    title: 'Echo v0.36.0 - Bot de Música, Chamada de Vídeo nos Canais de Voz & Correção do Chat',
    date: '23 de Setembro de 2026',
    tagline: 'Toque músicas do YouTube direto na chamada de voz com o novo Bot de Música, ligue a câmera durante as chamadas do servidor e conte com a correção de mensagens sobrepostas no chat de texto.',
    highlights: [
      {
        icon: '🎵',
        badge: 'NOVIDADE',
        title: 'Bot de Música nos Canais de Voz',
        description: 'Clique no botão de música na barra da chamada, cole um link do YouTube ou YouTube Music (ou digite o nome da música) e o Echo Music Bot entra na chamada e toca para todo mundo. Pause, pule, ajuste o volume ou pare quando quiser.'
      },
      {
        icon: '📹',
        badge: 'NOVIDADE',
        title: 'Chamada de Vídeo nos Canais de Voz',
        description: 'Ligue sua câmera durante uma chamada em canais de voz do servidor e veja o vídeo ao vivo de qualquer membro que também ativar a câmera, direto na grade de participantes.'
      },
      {
        icon: '💬',
        badge: 'CORREÇÃO',
        title: 'Mensagens do Chat Não Sobrepõem Mais',
        description: 'Corrigido um bug que fazia mensagens de texto ficarem sobrepostas umas às outras no chat, especialmente perto de mensagens de voz, ao carregar mensagens mais antigas.'
      },
      {
        icon: '👻',
        badge: 'CORREÇÃO',
        title: 'Status Invisível Agora Reflete Corretamente em Chamada',
        description: 'Corrigido um bug que mostrava "Em chamada" na lista de membros mesmo com o status definido como Invisível.'
      }
    ]
  },
  {
    version: '0.35.2',
    title: 'Echo v0.35.2 - Notificações Windows, Presença de Jogos Realtime & Segurança',
    date: '20 de Setembro de 2026',
    tagline: 'Notificações nativas no Windows para menções em canais, alerta visual na barra de tarefas, sincronização de jogos em tempo real para todos os membros, figurinhas limpas e segurança reforçada.',
    isLatest: false,
    highlights: [
      {
        icon: '🔔',
        badge: 'NOTIFICAÇÕES',
        title: 'Menções Nativas e Barra de Tarefas',
        description: 'Menções (@everyone, @here ou ao seu nome) em qualquer canal agora disparam notificações nativas do Windows e som mesmo com o Echo minimizado. O ícone da barra de tarefas pisca em laranja e exibe badge de mensagens não lidas.'
      },
      {
        icon: '🎮',
        badge: 'JOGOS',
        title: 'Detecção de Jogos em Tempo Real para Todos',
        description: 'Detecção corrigida para todos os membros da comunidade no Windows (VALORANT, CS2, etc.), fim do status de jogo fantasma/zumbi e atualização instantânea na barra de membros.'
      },
      {
        icon: '🖼️',
        badge: 'FIGURINHAS',
        title: 'Figurinhas Limpas Estilo WhatsApp',
        description: 'Seletor de figurinhas reformulado sem poluição visual. Importe suas imagens sem envio automático acidental para o chat, prontas para enviar quando quiser.'
      },
      {
        icon: '🛡️',
        badge: 'SEGURANÇA',
        title: 'Blindagem Total de Infraestrutura',
        description: 'Autorização estrita de salas de voz via Edge Functions, processamento de pagamentos 100% isolado no servidor sem arquivos de configuração locais e proteção contra execução indevida.'
      }
    ]
  },
  {
    version: '0.35.1',
    title: 'Echo v0.35.1 - Correção Crítica de Inicialização & Otimização de Processos',
    date: '19 de Setembro de 2026',
    tagline: 'Correção imediata na inicialização do aplicativo, blindagem do canal de comunicação principal e encerramento limpo para evitar processos travados em segundo plano.',
    isLatest: false,
    highlights: [
      {
        icon: '🚀',
        badge: 'CORREÇÃO CRÍTICA',
        title: 'Inicialização 100% Estável',
        description: 'Corrigido o conflito de registro de canal no Electron que impedia a janela do aplicativo de abrir após a atualização. Abertura imediata e fluida garantida.'
      },
      {
        icon: '🛡️',
        badge: 'ANTIVÍRUS & PERFORMANCE',
        title: 'Zero Falsos Positivos de Antivírus',
        description: 'Eliminada a chamada redundante de processos em segundo plano, garantindo que o Windows Defender e outros antivírus não bloqueiem a execução do Echo.'
      },
      {
        icon: '⚡',
        badge: 'INSTÂNCIA ÚNICA',
        title: 'Restauração Confiável da Janela',
        description: 'Se o aplicativo estiver aberto em segundo plano ou minimizado na bandeja, clicar no ícone da área de trabalho restaura e foca a janela instantaneamente sem travar.'
      }
    ]
  },
  {
    version: '0.35.0',
    title: 'Echo v0.35.0 - Crie suas Figurinhas a partir de Fotos (WhatsApp Style)',
    date: '19 de Setembro de 2026',
    tagline: 'Fim dos stickers padrões estáticos! Crie figurinhas personalizadas enviando fotos, memes ou GIFs diretamente do seu computador, igualzinho no WhatsApp.',
    highlights: [
      {
        icon: '📸',
        badge: 'CRIADOR DE STICKERS',
        title: 'Crie Figurinhas com Qualquer Foto',
        description: 'Clique em "+ Criar Figurinha" ou arraste qualquer foto, meme ou imagem do seu computador. O Echo redimensiona e otimiza automaticamente em alta definição, salvando em sua biblioteca pessoal e enviando imediatamente.'
      },
      {
        icon: '🗑️',
        badge: 'BIBLIOTECA PESSOAL',
        title: 'Gerencie sua Coleção Pessoal',
        description: 'Todas as suas figurinhas criadas ficam salvas na sua biblioteca para você usar quando quiser em canais, DMs e grupos. Passe o mouse sobre qualquer figurinha para excluí-la facilmente pelo botão "✕".'
      },
      {
        icon: '📥',
        badge: 'DRAG & DROP',
        title: 'Arrastar e Soltar Imagens',
        description: 'Arraste uma foto da sua pasta ou da área de trabalho diretamente para dentro do seletor de figurinhas para transformá-la instantaneamente em figurinha no chat!'
      }
    ]
  },
  {
    version: '0.34.4',
    title: 'Echo v0.34.4 - Figurinhas Locais Instantâneas, Detecção de Jogos Robusta & Nova Aba Teclas de Atalho',
    date: '19 de Setembro de 2026',
    tagline: 'Figurinhas 100% locais sem falhas de conexão, sincronização precisa de status de jogos (VALORANT) e nova aba dedicada de Teclas de Atalho na barra lateral.',
    highlights: [
      {
        icon: '🎨',
        badge: 'STICKERS LOCAIS',
        title: 'Figurinhas 100% Locais & Instantâneas',
        description: 'Zero links externos ou problemas de carregamento! Todos os 36 stickers dos pacotes Echo Vibes, Gaming e Memes BR agora são renderizados localmente em alta resolução vetorial animada, garantindo envio imediato em servidores, DMs e grupos.'
      },
      {
        icon: '⌨️',
        badge: 'NOVA ABA',
        title: 'Aba Dedicada: Teclas de Atalho',
        description: 'Seus atalhos globais agora têm uma seção exclusiva e organizada na barra lateral de configurações. Configure Push-to-Talk, Mudo (F8), Deafen (F9), Filtro de Ruído IA (F7) e Mini Overlay Gamer, com suporte total a teclados 60%, TKL e 100%.'
      },
      {
        icon: '🎯',
        badge: 'ATIVIDADE',
        title: 'Presença e Detecção do VALORANT e Jogos',
        description: 'Correção crítica no canal de comunicação do Electron para leitura de processos ativos. Agora, mesmo em chamadas de voz e sob o Riot Vanguard, a atividade "Jogando VALORANT" é atualizada e visível para todos os amigos no servidor.'
      }
    ]
  },
  {
    version: '0.34.3',
    title: 'Echo v0.34.3 - Transmissão a 60 FPS Grátis, Group DMs e Stickers',
    date: '19 de Setembro de 2026',
    tagline: 'Transmissão de tela e jogos a 60 FPS liberada 100% gratuita para todos os usuários, criação de grupos diretos sem servidor, figurinhas animadas e bloqueio de membros indesejados.',
    highlights: [
      {
        icon: '⚡',
        badge: '60 FPS LIVRE',
        title: 'Transmissão a 60 FPS Totalmente Gratuita',
        description: 'Fim do paywall! Transmita telas, janelas e qualquer jogo a 60 quadros por segundo com máxima fluidez e aceleração de hardware nativa sem precisar de assinatura ou pagamento.'
      },
      {
        icon: '👥',
        badge: 'GROUP DMs',
        title: 'Conversas em Grupo sem Criar Servidor',
        description: 'Agora você pode reunir até 10 amigos em um único chat privado diretamente da aba Amigos! Conte com histórico persistente, indicador de digitação em grupo e opção de sair a qualquer momento.'
      },
      {
        icon: '🎨',
        badge: 'STICKERS',
        title: 'Pacotes de Figurinhas Animadas',
        description: 'Chegaram os Stickers ao Echo! Três pacotes exclusivos: Echo Vibes, Gaming e Memes BR. Envie figurinhas animadas de alta resolução nos canais de texto de servidores, DMs e grupos.'
      },
      {
        icon: '🚫',
        badge: 'PRIVACIDADE',
        title: 'Bloqueio Completo de Usuários',
        description: 'Bloqueie usuários indesejados pelo perfil ou card hover. Mensagens e broadcasts de pessoas bloqueadas são instantaneamente ocultados. Você pode desbloqueá-los a qualquer momento em Configurações > Privacidade & Bloqueios.'
      }
    ]
  },
  {
    version: '0.34.2',
    title: 'Echo v0.34.2 - Correção Definitiva da Detecção e Transmissão de Jogos (VALORANT)',
    date: '18 de Setembro de 2026',
    tagline: 'Correção na sincronização global de jogos entre membros (mesmo em chamada de voz), caminho de escaneamento ultra-robusto no Windows e eliminação de conflitos de presença.',
    highlights: [
      {
        icon: '🎮',
        badge: 'GAME PRESENCE',
        title: 'Sincronização de Jogos em Tempo Real entre Membros',
        description: 'Corrigida a fusão de estados no Realtime do Supabase. O jogo do seu amigo (como VALORANT) agora aparece instantaneamente na barra de membros e no perfil, mesmo quando ele estiver conectado em um canal de voz.'
      },
      {
        icon: '🛡️',
        badge: 'SCANNER NATIVO',
        title: 'Detecção Confiável no Windows (Vanguard / Riot)',
        description: 'O escaneador de processos agora usa o caminho absoluto do System32 do Windows e tempos limite ampliados, garantindo a detecção precisa de jogos com anti-cheat como VALORANT e Counter-Strike 2.'
      },
      {
        icon: '🔊',
        badge: 'INTERFACE',
        title: 'Status Híbrido: Jogo Ativo + Indicador de Voz',
        description: 'Membros que estiverem jogando e conversando em chamada de voz agora exibem o título do jogo com a logo oficial acompanhados de um mini indicador de áudio.'
      }
    ]
  },
  {
    version: '0.34.1',
    title: 'Echo v0.34.1 - Novo Card de Membro, Notificações Nativas no Windows & GIFs Sincronizados',
    date: '18 de Setembro de 2026',
    tagline: 'Card flutuante de membros completamente reformulado com ações rápidas e bio, suporte completo a notificações nativas do Windows com redirecionamento ao clicar, e Soundboard Gamer 100% calibrada.',
    isLatest: false,
    highlights: [
      {
        icon: '🎴',
        badge: 'INTERFACE & DESIGN',
        title: 'Novo Card de Membro (Hover)',
        description: 'Design moderno com badges em destaque (Dono do Espaço, cargos e status), pronomes, seção "Sobre Mim" (Bio) e botões de ação rápida para enviar mensagem ou abrir o perfil em 1 clique.'
      },
      {
        icon: '🔔',
        badge: 'NOTIFICAÇÕES DO WINDOWS',
        title: 'Notificações Nativas com Redirecionamento',
        description: 'O Echo agora emite notificações oficiais na Central de Ações do Windows 10/11 com som e ícone. Ao clicar na notificação (no Windows ou dentro do app), você é levado diretamente para a conversa de quem te enviou mensagem.'
      },
      {
        icon: '📢',
        badge: 'CORREÇÃO DE ÁUDIO',
        title: 'Soundboard Gamer 100% Funcional',
        description: 'Corrigido o sistema de sintetização e transmissão de efeitos sonoros (Buzina MLG, Vitória, Level Up, Bruh, etc.). Os áudios agora tocam imediatamente para quem aciona e transmitem via LiveKit com feedback tátil na interface.'
      },
      {
        icon: '🌐',
        badge: 'NUVEM & SINCRONIZAÇÃO',
        title: 'Visibilidade Global de Banners (GIF)',
        description: 'Banners personalizados agora persistem nas contas dos usuários no Supabase e carregam automaticamente para qualquer outro membro na barra lateral e perfil completo.'
      },
      {
        icon: '⚡',
        badge: 'PERFORMANCE',
        title: 'Otimização Extrema de Consumo no Banco',
        description: 'Os arquivos de imagem e GIF são armazenados no Storage com distribuição em CDN, armazenando apenas URLs leves no banco e protegendo o WebSocket de presença em tempo real.'
      },
      {
        icon: '🎮',
        badge: 'GAME PRESENCE',
        title: 'Logos Oficiais de Jogos no Perfil (VALORANT, CS2, etc.)',
        description: 'Substituído o ícone genérico de controle por logos vetoriais autênticos (com as cores e marcas oficiais da Riot, Valve, etc.) na modal de perfil, no card rápido e na lista de conversas.'
      }
    ]
  },
  {
    version: '0.34.0',
    title: 'Echo v0.34.0 - Suporte Total a Banners Animados (GIF) e Sincronização em Tempo Real',
    date: '17 de Setembro de 2026',
    tagline: 'Seus GIFs animados e banners personalizados agora brilham nos cards rápidos de membro e no perfil completo, com sincronização global entre todos os usuários.',
    isLatest: false,
    highlights: [
      {
        icon: '✨',
        badge: 'COSMÉTICOS & PERFIL',
        title: 'Banners Animados (GIF) nos Cards de Membro',
        description: 'Ao passar o mouse sobre qualquer membro na lista lateral ou no chat, o card rápido agora exibe o banner customizado e roda GIFs animados em loop com enquadramento perfeito.'
      },
      {
        icon: '🔄',
        badge: 'SINCRONIZAÇÃO GLOBAL',
        title: 'Banners Sincronizados em Tempo Real',
        description: 'Os dados do seu banner e texturas são transmitidos instantaneamente para todos os membros conectados através do sistema de presença em tempo real.'
      },
      {
        icon: '🖼️',
        badge: 'VISUAL EXPANDIDO',
        title: 'Área de Banner Proporcional e Elegante',
        description: 'Altura aumentada de 46px para 68px nos popovers rápidos e 112px no perfil completo com sombreamento suave na base, dando visibilidade total à sua arte.'
      }
    ]
  },
  {
    version: '0.33.9',
    title: 'Echo v0.33.9 - Detecção de Valorant, Menções com @, Mover Membros e Fim de Vazamentos de Áudio',
    date: '17 de Setembro de 2026',
    tagline: 'Detecção garantida de jogos com anti-cheat Vanguard, menções interativas no chat, movimentação de membros por arrastar e soltar e silenciamento 100% estanque.',
    isLatest: false,
    highlights: [
      {
        icon: '🎯',
        badge: 'STATUS GAMER',
        title: 'Detecção de VALORANT & Vanguard',
        description: 'Detecção imediata de jogos como VALORANT mesmo sob o anti-cheat Riot Vanguard, exibindo sua atividade para todos os membros sem atrasos.'
      },
      {
        icon: '🔇',
        badge: 'ÁUDIO & PRIVACIDADE',
        title: 'Mudo e Ensurdecer Sem Vazamentos',
        description: 'Silenciamento 100% estanque: tanto a voz quanto o áudio de transmissões de tela são completamente cortados ao silenciar um usuário ou ensurdecer o fone.'
      },
      {
        icon: '💬',
        badge: 'CHAT INTELIGENTE',
        title: 'Menções Interativas com @',
        description: 'Digite @ em qualquer canal para abrir a lista suspensa de membros estilo WhatsApp e Discord, com navegação por teclado e destaque visual.'
      },
      {
        icon: '🔀',
        badge: 'MODERAÇÃO DE VOZ',
        title: 'Mover Membros entre Salas de Voz',
        description: 'Arraste e solte membros entre salas de voz na barra lateral ou use a nova opção "Mover para Canal..." no menu de contexto.'
      },
      {
        icon: '📺',
        badge: 'STREAMING',
        title: 'Mini Player Flutuante Renovado',
        description: 'Miniplayer PiP sempre no topo com ícones modernos em SVG, botão de acesso rápido na barra de voz conectada e sem emojis padrão do sistema.'
      }
    ]
  },
  {
    version: '0.33.8',
    title: 'Echo v0.33.8 - Personalização de Atalhos para Teclados 60%, Tamanho de Fotos e Anti-Spam',
    date: '17 de Setembro de 2026',
    tagline: 'Gravação livre de atalhos in-game para qualquer teclado, ajuste de tamanho de imagens na importação e proteção inteligente contra spam ativa para todos.',
    isLatest: false,
    highlights: [
      {
        icon: '⌨️',
        badge: 'TECLADOS 60% & GAMERS',
        title: 'Gravação Interativa de Atalhos',
        description: 'Grave qualquer tecla ou combinação no teclado (ex: Alt+M, Ctrl+M, Insert, Delete, Pause) para mutar mic, silenciar fone ou ligar filtro de IA durante qualquer jogo.'
      },
      {
        icon: '📐',
        badge: 'MÍDIA & CHAT',
        title: 'Ajuste de Tamanho de Fotos ao Importar',
        description: 'Ao anexar ou colar fotos no chat, escolha o tamanho ideal (Pequeno, Médio, Grande ou Máximo) com pré-visualização antes de enviar.'
      },
      {
        icon: '🛡️',
        badge: 'SEGURANÇA DO CHAT',
        title: 'Timer Anti-Flood e Anti-Spam Geral',
        description: 'Proteção contra envios acelerados ou repetições consecutivas com timer visual de cooldown na caixa de texto para todos os membros.'
      },
      {
        icon: '🖼️',
        badge: 'IDENTIDADE',
        title: 'Ajuste e Enquadramento de Avatar',
        description: 'Novo modal com slider de zoom e posicionamento de foto para enquadramento perfeito do seu avatar e capa de perfil.'
      }
    ]
  },
  {
    version: '0.33.7',
    title: 'Echo v0.33.7 - Sincronização em Tempo Real de Canais de Voz',
    date: '17 de Setembro de 2026',
    tagline: 'Veja instantaneamente quem está em qualquer canal de voz diretamente na barra lateral, com sincronização resiliente em tempo real e broadcast ativo.',
    isLatest: false,
    highlights: [
      {
        icon: '🎙️',
        badge: 'PRESENÇA EM TEMPO REAL',
        title: 'Membros Visíveis Fora da Chamada',
        description: 'Agora você pode ver todos os participantes que já estão dentro de qualquer canal de voz diretamente na barra lateral, antes mesmo de entrar na call.'
      },
      {
        icon: '⚡',
        badge: 'SINCRONIZAÇÃO HÍBRIDA',
        title: 'Broadcast Instantâneo e Keepalive',
        description: 'Eventos de entrada, saída, microfone mutado e compartilhamento de tela são transmitidos com latência ultrabaixa (<50ms) e renovação contínua de conexão.'
      },
      {
        icon: '🌐',
        badge: 'REDUNDÂNCIA GLOBAL',
        title: 'Presença Global Integrada',
        description: 'Camada de fallback na presença global garante que avatares e nomes de quem está em chamadas continuem visíveis mesmo com oscilações de rede.'
      },
      {
        icon: '🛡️',
        badge: 'ESTABILIDADE',
        title: 'Inscrições Persistentes de Servidor',
        description: 'Canais de áudio e presença permanecem conectados durante a navegação sem desconexões acidentais ou perda de sincronia.'
      }
    ]
  },
  {
    version: '0.33.6',
    title: 'Echo v0.33.6 - Convites Diretos de Servidor, Moderação e Otimizações de Chat',
    date: '16 de Setembro de 2026',
    tagline: 'Entre em comunidades instantaneamente por link, novo modal de convite com links rápidos, exclusão de mensagens para moderadores e chat ultrarrápido.',
    isLatest: false,
    highlights: [
      {
        icon: '🔗',
        badge: 'CONVITES & DEEP LINK',
        title: 'Convites Diretos de Servidor',
        description: 'Entre em comunidades com 1 clique através de links de convite (echo:// e web) com card interativo de confirmação e sincronização em tempo real na lista de servidores.'
      },
      {
        icon: '🛡️',
        badge: 'MODERAÇÃO ATIVA',
        title: 'Exclusão de Mensagens para Moderadores',
        description: 'Donos de servidor e moderadores com permissão de gerenciar mensagens agora podem remover mensagens de terceiros no banco de dados para combater spam e abusos.'
      },
      {
        icon: '⚡',
        badge: 'PERFORMANCE',
        title: 'Otimização de DMs e Canais',
        description: 'Índices compostos avançados no Supabase eliminam lentidões em conversas diretas, garantindo carregamento instantâneo do histórico e menor consumo de recursos.'
      },
      {
        icon: '💬',
        badge: 'RECURSOS DE CHAT',
        title: 'Respostas Nativas e Status de Edição',
        description: 'Respostas agora guardam a referência direta da mensagem citada, mensagens editadas são identificadas automaticamente e recibos de leitura foram integrados às DMs.'
      }
    ]
  },
  {
    version: '0.33.5',
    title: 'Echo v0.33.5 - Assistir Transmissão na Lateral e Barra de Chats Diretos',
    date: '14 de Setembro de 2026',
    tagline: 'Assista a transmissões ao vivo de amigos com 1 clique direto na barra lateral, novo menu rápido de chamada e barra dedicada de Mensagens Diretas.',
    isLatest: false,
    highlights: [
      {
        icon: '📺',
        badge: 'STREAMING AO VIVO',
        title: 'Assistir Transmissão na Lateral',
        description: 'Clique em qualquer amigo transmitindo na barra lateral dos canais para sintonizar imediatamente na transmissão, ajustar volume ou abrir seu perfil com 1 clique.'
      },
      {
        icon: '💬',
        badge: 'MENSAGENS DIRETAS',
        title: 'Nova Barra Lateral de Chats',
        description: 'A tela de amigos agora traz uma barra lateral dedicada para acesso instantâneo a todas as conversas diretas recentes, com busca rápida e badges de não lidas.'
      },
      {
        icon: '🎧',
        badge: 'ZERO RETORNO',
        title: 'Filtro de Voz na Transmissão de Tela Inteira',
        description: 'Transmissões de monitor agora filtram e removem automaticamente a chamada de voz do Echo via Windows CoreAudio, eliminando o retorno/eco da sua voz para quem está assistindo.'
      },
      {
        icon: '⚽',
        badge: 'JOGOS',
        title: 'Suporte a eFootball PES e Calibração de FPS',
        description: 'Detecção aprimorada para jogos como PES e calibrador inteligente de taxa de quadros para manter 30/60 FPS fluidos mesmo em telas estáticas.'
      }
    ]
  },
  {
    version: '0.33.4',
    title: 'Echo v0.33.4 - Persistência Permanente de Decorações de Avatar e Efeitos',
    date: '14 de Setembro de 2026',
    tagline: 'Decorações de avatar e efeitos de perfil agora permanecem visíveis para sempre, mesmo quando o usuário fica offline, sai de chamadas ou navega entre servidores.',
    isLatest: false,
    highlights: [
      {
        icon: '🔥',
        badge: 'COSMÉTICOS',
        title: 'Efeitos Permanentes',
        description: 'Decorações de avatar (como Fogo/Plasma) agora são carregadas e persistidas diretamente do perfil no banco de dados. Nunca mais somem ao desconectar ou trocar de servidor.'
      },
      {
        icon: '⚡',
        badge: 'TEMPO REAL',
        title: 'Sincronização Instantânea de Perfis',
        description: 'Quando qualquer membro equipa ou troca uma decoração na loja ou inventário, todos os servidores e chats recebem a atualização imediatamente.'
      }
    ]
  },
  {
    version: '0.33.3',
    title: 'Echo v0.33.3 - Isolamento Estrito de Mensagens e TopBar Estável',
    date: '14 de Setembro de 2026',
    tagline: 'Fim permanente de mensagens cruzadas entre canais, eliminação de cache antigo em disco e navegação estável sem saltos de layout.',
    isLatest: false,
    highlights: [
      {
        icon: '🛡️',
        badge: 'ISOLAMENTO TOTAL',
        title: 'Canais 100% Isolados',
        description: 'Implementado isolamento rigoroso em 5 camadas. Cada canal exibe única e exclusivamente as suas próprias mensagens, com descarte automático de dados de navegações anteriores.'
      },
      {
        icon: '🧹',
        badge: 'CACHE EM MEMÓRIA',
        title: 'Eliminação de Cache em Disco',
        description: 'Removida a persistência em localStorage que causava contaminação cruzada. As mensagens agora vivem em memória RAM por sessão com sincronização em tempo real.'
      },
      {
        icon: '🚀',
        badge: 'ESTABILIDADE',
        title: 'Navegação sem Saltos de Tela',
        description: 'Barra superior agora fica fixada por padrão, eliminando os saltos de layout de 52px e o travamento de cards flutuantes ao alternar servidores.'
      }
    ]
  },
  {
    version: '0.33.2',
    title: 'Echo v0.33.2 - Dock Flutuante de Transmissão e Fim de Informações Duplicadas',
    date: '12 de Setembro de 2026',
    tagline: 'Novo dock flutuante centralizado estilo Dynamic Island para ouvintes, fim de barras vazias de ponta a ponta e eliminação de duplicidades ao assistir transmissões.',
    isLatest: false,
    highlights: [
      {
        icon: '🏝️',
        badge: 'DYNAMIC DOCK',
        title: 'Dock Flutuante de Participantes',
        description: 'A barra inferior esticada foi substituída por um dock centralizado compacto em formato de cápsula com vidro translúcido que abraça exatamente quem está na chamada.'
      },
      {
        icon: '🎯',
        badge: 'ZERO REDUNDÂNCIA',
        title: 'Fim do Streamer Duplicado',
        description: 'Ao focar em uma transmissão, quem está apresentando permanece em destaque no topo e no player, enquanto o dock inferior foca nos ouvintes da chamada sem repetições.'
      },
      {
        icon: '🗣️',
        badge: 'INDICADOR DE VOZ',
        title: 'Halo Ativo no Apresentador',
        description: 'A aba superior do streamer ao vivo agora se ilumina com o anel verde de voz sempre que ele falar durante a transmissão.'
      },
      {
        icon: '🎛️',
        badge: 'CONTROLE INTELIGENTE',
        title: 'Barra Lateral Contextual na Chamada',
        description: 'Ao estar dentro da sala de voz, o card lateral se torna ultracompacto e oculta botões duplicados, mantendo todo o foco no centro da tela e reaparecendo automaticamente se você navegar para chats de texto ou DMs.'
      },
      {
        icon: '🔇',
        badge: 'TRANSMISSÃO PRECISA',
        title: 'Fechar Vídeo e Silenciar Transmissão',
        description: 'Ao clicar em "Fechar Vídeo", a transmissão fecha de verdade sem reaberturas indesejadas e o áudio do jogo/tela é silenciado imediatamente, mantendo apenas a voz dos amigos na chamada.'
      },
      {
        icon: '👥',
        badge: 'GRADE MINIMALISTA',
        title: 'Grade de Voz Centralizada e Elegante',
        description: 'Eliminamos banners gigantes e vazios. Ao fechar o vídeo, os participantes ficam centralizados na tela em cards proporcionais e harmoniosos, com acesso direto à transmissão pelo card do streamer.'
      }
    ]
  },
  {
    version: '0.33.1',
    title: 'Echo v0.33.1 - Conforto Visual, Tipografia Nítida, Minilua de Ausente e Correção de Status',
    date: '11 de Setembro de 2026',
    tagline: 'Fontes do chat com leitura descansada e alto contraste, balões de mensagem sem clarão, autêntica minilua crescente para Ausente e trava de status de chamada para membros offline.',
    isLatest: false,
    highlights: [
      {
        icon: '🌙',
        badge: 'STATUS DISCORD-GRADE',
        title: 'Minilua Crescente para Status Ausente',
        description: 'O status Ausente agora exibe a icônica minilua crescente recortada via máscara vetorial em todos os avatares, rodapé do perfil e seletores de status.'
      },
      {
        icon: '👁️',
        badge: 'LEITURA DESFADIGADA',
        title: 'Tipografia Nítida & Texto Primário no Chat',
        description: 'O corpo das mensagens agora utiliza cor primária de alto contraste (#f1f5f9) com suavização subpixel otimizada, eliminando textos apagados e cansaço visual.'
      },
      {
        icon: '🎨',
        badge: 'ANTI-OFUSCAMENTO',
        title: 'Balões de Mensagem & Cores de Destaque Suaves',
        description: 'Mensagens enviadas ganharam superfície escura translúcida com matiz suave da cor de destaque, eliminando o clarão neon ofuscante sem perder o estilo.'
      },
      {
        icon: '🔊',
        badge: 'CORREÇÃO DE STATUS',
        title: 'Trava de Chamada para Membros Offline',
        description: 'Membros com status offline ou invisível nunca mais exibirão a tag "Em chamada" na barra lateral de servidores.'
      }
    ]
  },
  {
    version: '0.33.0',
    title: 'Echo v0.33.0 - Chat Refatorado, Links Universais, YouTube Music e Mídias com Zoom',
    date: '11 de Setembro de 2026',
    tagline: 'Envio de imagens com Ctrl+V, links clicáveis com abertura no navegador padrão, card integrado do YouTube Music, visualizador de imagens com zoom 100% e fim de mensagens sobrepostas.',
    isLatest: false,
    highlights: [
      {
        icon: '🔗',
        badge: 'LINKS & YOUTUBE MUSIC',
        title: 'Navegação Direta no Navegador Padrão',
        description: 'Links externos e do YouTube Music agora abrem diretamente no seu navegador padrão do Windows (Chrome/Edge), com card dedicado e banner em alta definição.'
      },
      {
        icon: '📋',
        badge: 'CLIPBOARD RÁPIDO',
        title: 'Colar Imagens Direto com Ctrl + V',
        description: 'Tire um print de qualquer tela e pressione Ctrl+V no chat de texto ou DM para carregar o preview instantâneo e enviar com um clique ou pressionando Enter.'
      },
      {
        icon: '🖼️',
        badge: 'LIGHTBOX DE IMAGENS',
        title: 'Visualizador em Tela Cheia com Zoom 100%',
        description: 'Novo modal de visualização de mídias com alternância de zoom, download rápido, cópia de link direto e ícones vetoriais SVG sem tooltips nativos do Windows.'
      },
      {
        icon: '💬',
        badge: 'DMS REESTRUTURADAS',
        title: 'Fim de Mensagens Sobrepostas e Balão Ajustado',
        description: 'Chat de amigos reconstruído em fluxo vertical contínuo, balões que abraçam exatamente o texto e cards de mídia empilhados de forma limpa.'
      },
      {
        icon: '⚡',
        badge: 'ATUALIZAÇÃO SUAVE',
        title: 'Instalação Silenciosa e Reinicialização Rápida',
        description: 'Overlay com desfoque profundo e logotipo animado ao aplicar atualizações, reiniciando o aplicativo sem janelas externas de instaladores.'
      }
    ]
  },
  {
    version: '0.32.9',
    title: 'Echo v0.32.9 - Novo Hub de Amigos: Minimalista, Ágil e com Micro-Animações',
    date: '11 de Setembro de 2026',
    tagline: 'Interface de amigos completamente redesenhada: eliminação da poluição visual, alertas estilo WhatsApp, navegação em 2 colunas, modularização de CSS e novas micro-animações táteis.',
    isLatest: false,
    highlights: [
      {
        icon: '🎨',
        badge: 'DESIGN MINIMALISTA',
        title: 'Layout em 2 Colunas e Foco no Essencial',
        description: 'Barra lateral consolidada com atividades ao vivo (Ativo Agora), eliminando a coluna duplicada e o botão redundante para uma interface limpa e focada.'
      },
      {
        icon: '💬',
        badge: 'ALERTAS ESTILO WHATSAPP',
        title: 'Indicador Visual de Mensagens Não Lidas',
        description: 'Badge circular verde vibrante diretamente no card do amigo com animação sutil de pulsação, destacando conversas pendentes sem poluir.'
      },
      {
        icon: '✨',
        badge: 'MICRO-ANIMAÇÕES & TÁTIL',
        title: 'Ações Rápidas Escalonadas e Status Vivos',
        description: 'Botões de ação com delay progressivo ao passar o mouse, compressão elástica ao clique, halo respiratório no status online e shimmer na tag de jogos.'
      },
      {
        icon: '🔍',
        badge: 'BUSCA INTERATIVA',
        title: 'Barra de Pesquisa com Expansão Neon',
        description: 'Expansão suave com foco em ciano neon, tecla Ctrl K com relevo 3D de tecla mecânica e botão rápido para limpar pesquisa.'
      }
    ]
  },
  {
    version: '0.32.8',
    title: 'Echo v0.32.8 - Áudio de Tela em Tempo Real (Estilo Discord & Zero Atraso)',
    date: '10 de Setembro de 2026',
    tagline: 'Eliminação definitiva de buffers artificiais na captura de áudio: voz e lábios 100% em sincronia automática, player minimalista limpo e atalhos rápidos.',
    highlights: [
      {
        icon: '⚡',
        badge: 'ZERO BUFFER ARTIFICIAL',
        title: 'Buffer de Captura Reduzido para 20ms',
        description: 'Eliminados os 120ms de retenção artificial de áudio. Agora os pacotes de som do jogo/filme são emitidos instantaneamente com os quadros de vídeo H.264.'
      },
      {
        icon: '✨',
        badge: 'INTERFACE MINIMALISTA',
        title: 'Player Limpo Sem Botões Manuais Desnecessários',
        description: 'Removido o seletor manual da barra de controles para oferecer a mesma experiência pura e elegante do Discord. A sincronia é automática.'
      },
      {
        icon: '⌨️',
        badge: 'ATALHOS SILENCIOSOS',
        title: 'Atalhos [ e ] para Ajuste Fino Opcional',
        description: 'Usuários avançados que desejarem compensar latência de telas específicas ainda podem usar as teclas [ e ] com diagnóstico visível no painel Stats.'
      }
    ]
  },
  {
    version: '0.32.7',
    title: 'Echo v0.32.7 - Calibração Fina de Sincronia Labial',
    date: '10 de Setembro de 2026',
    tagline: 'Ajuste milimétrico de latência de buffer para transmissão de tela.',
    highlights: [
      {
        icon: '🎯',
        badge: 'SINCRONIA EXATA',
        title: 'Calibração Fina a 120ms',
        description: 'Redução do tempo de buffer para 120ms (5760 amostras), eliminando o descompasso onde a boca abria ligeiramente antes do som.'
      },
      {
        icon: '⚡',
        badge: 'AJUSTE DINÂMICO',
        title: 'Buffer NetEQ e Controle ao Vivo',
        description: 'Mantido controle dinâmico no player com atalhos de teclado para compensação instantânea em qualquer monitor.'
      }
    ]
  },
  {
    version: '0.32.6',
    title: 'Echo v0.32.6 - Sincronização Labial A/V Definitiva (Emissor & Receptor)',
    date: '10 de Setembro de 2026',
    tagline: 'Alinhamento em tempo real entre a fala dos personagens e a imagem em filmes e jogos: buffer calibrado na captura (160ms) e controle nativo WebRTC jitterBufferTarget no player.',
    highlights: [
      {
        icon: '🎬',
        badge: 'ALINHAMENTO EMISSOR',
        title: 'Buffer de Captura Calibrado com H.264 (160ms)',
        description: 'O áudio da tela capturado pelo AudioWorklet agora acompanha o tempo exato de compressão e renderização de vídeo da GPU, eliminando o som adiantado na raiz.'
      },
      {
        icon: '⚡',
        badge: 'WEBRTC JITTER BUFFER',
        title: 'Controle de Playout Nativo no Espectador',
        description: 'Ajuste de sincronia no player com suporte a atalhos ([ diminui, ] aumenta) atuando diretamente no buffer NetEQ em C++ do Chromium.'
      },
      {
        icon: '🛡️',
        badge: 'DRIFT CORRECTION',
        title: 'Zero Deslocamento e Voz Limpa',
        description: 'Compensação automática e suave de buffer: a sincronia se mantém firme mesmo após horas de filme sem robotização.'
      }
    ]
  },
  {
    version: '0.32.5',
    title: 'Echo v0.32.5 - Sincronização Labial Nativa WebRTC (Estilo Discord)',
    date: '10 de Setembro de 2026',
    tagline: 'Solução definitiva para sincronia de filmes e jogos: unificação de áudio e vídeo de tela no mesmo fluxo nativo com Lip-Sync automático em C++ no Chromium, sem necessidade de ajustes manuais.',
    highlights: [
      {
        icon: '⚡',
        badge: 'LIP-SYNC NATIVO',
        title: 'Sincronização Labial Automática via C++ (WebRTC A/V)',
        description: 'Faixas de áudio e vídeo da transmissão agora são entregues unificadas no elemento de vídeo, ativando o motor interno de sincronização automática do Chromium que adapta a fala em tempo real à renderização da GPU.'
      },
      {
        icon: '🎯',
        badge: 'ZERO CONFIGURAÇÃO',
        title: 'Fim dos Ajustes Manuais de Milissegundos',
        description: 'O som não fica adiantado e nem atrasado: a sincronia acompanha dinamicamente variações de framerate e jitter de rede como no Discord.'
      },
      {
        icon: '📻',
        badge: 'BACKGROUND PLAY',
        title: 'Áudio Contínuo em Segundo Plano',
        description: 'Se você trocar para o chat de texto ou minimizar o player, o áudio da live continua tocando perfeitamente sem interrupção e sem eco.'
      }
    ]
  },
  {
    version: '0.32.4',
    title: 'Echo v0.32.4 - Sincronização Labial A/V Exata & Controle de Sincronia ao Vivo',
    date: '10 de Setembro de 2026',
    tagline: 'Alinhamento milimétrico entre fala e vídeo para quem assiste: motor de atraso Web Audio DelayNode que neutraliza a latência de decodificação H.264 do vídeo, além de seletor ao vivo de sincronia (ms) na tela.',
    highlights: [
      {
        icon: '🎬',
        badge: 'LIP-SYNC',
        title: 'Compensação de Decodificação de Vídeo no Espectador',
        description: 'Implementado motor Web Audio com DelayNode calibrado por padrão em 200ms para o espectador, neutralizando o tempo de jitter buffer e decodificação H.264 da GPU para que a fala dos personagens nunca chegue adiantada em relação à boca.'
      },
      {
        icon: '⏱️',
        badge: 'CONTROLE AO VIVO',
        title: 'Seletor Interativo de Sincronia Labial',
        description: 'Novo controle "[-] 200ms [+]" na barra do player de transmissão (e atalhos de teclado "[" e "]") para ajuste milimétrico instantâneo de acordo com o filme, série ou taxa de quadros.'
      },
      {
        icon: '🎧',
        badge: 'ÁUDIO CRISTALINO',
        title: 'Pipeline Estéreo 128 kbps Sem Cortes',
        description: 'Buffer do transmissor e receptor otimizados contra robotização, oscilações de rede e cortes DTX.'
      }
    ]
  },
  {
    version: '0.32.3',
    title: 'Echo v0.32.3 - Sincronização Labial & Áudio Cristalino em Transmissões',
    date: '10 de Setembro de 2026',
    tagline: 'Fim do atraso na fala dos personagens e da voz robótica em filmes e jogos: novo pipeline de áudio via AudioWorklet com correção de deriva (drift) em tempo real e streaming estéreo de 128 kbps sem cortes.',
    isLatest: false,
    highlights: [
      {
        icon: '🎙️',
        badge: 'ÁUDIO',
        title: 'Sincronização Labial em Tempo Real (Soft Drift)',
        description: 'Buffer travado a ~30ms que compensa e descarta atrasos automaticamente, mantendo a fala dos personagens 100% alinhada à boca no vídeo durante todo o filme.'
      },
      {
        icon: '⚡',
        badge: 'WORKLET',
        title: 'AudioWorklet em Thread Isolada do SO',
        description: 'O som da tela agora roda em thread dedicada de áudio em tempo real, imune a picos de CPU, renderização do React ou janelas de jogos, eliminando estalos e voz robótica.'
      },
      {
        icon: '🎵',
        badge: 'QUALIDADE',
        title: 'Streaming Estéreo 128 kbps Sem DTX',
        description: 'Transmissão contínua sem cortes em sussurros e trilhas orquestradas, preservando a fidelidade cinematográfica original com transporte TCP imediato (Zero Nagle).'
      }
    ]
  },
  {
    version: '0.32.2',
    title: 'Echo v0.32.2 - Tela Cheia Imersiva Sem Barra do Windows em Transmissões',
    date: '10 de Setembro de 2026',
    tagline: 'Experiência de tela cheia 100% imersiva ao assistir transmissões de amigos: o aplicativo agora entra no modo Tela Cheia Nativo do Windows ocultando completamente a barra de tarefas.',
    isLatest: false,
    highlights: [
      {
        icon: '🖥️',
        badge: 'TELA CHEIA',
        title: 'Modo Tela Cheia Real no Windows',
        description: 'Ao clicar no botão de tela cheia ou pressionar Esc, o Echo agora alterna a janela para Tela Cheia Nativa do sistema operacional, ocultando a barra de tarefas do Windows para uma visualização imersiva e sem distrações.'
      },
      {
        icon: '⌨️',
        badge: 'ATALHOS',
        title: 'Saída Rápida com Esc ou Botão',
        description: 'Pressione Esc a qualquer momento ou clique no botão do player para restaurar instantaneamente a janela do Echo ao tamanho normal e reexibir a barra do Windows.'
      }
    ]
  },
  {
    version: '0.32.1',
    title: 'Echo v0.32.1 - Correção Visual do Rodapé de Perfil, Auréolas & Status Gamer',
    date: '10 de Setembro de 2026',
    tagline: 'Ajustes finos no rodapé de perfil: auréolas e decorações com respiro total sem cortes, separação impecável de nome e status, indicador luminoso de presença e sincronização contínua de jogos ativos.',
    isLatest: false,
    highlights: [
      {
        icon: '👑',
        badge: 'VISUAL',
        title: 'Auréola e Decorações com Respiro Perfeito',
        description: 'Ajustado o padding superior do rodapé para 16px com overflow visível, garantindo que a Auréola Celestial e efeitos elevados fiquem inteiros e sem cortes na borda superior.'
      },
      {
        icon: '👤',
        badge: 'PERFIL',
        title: 'Separação Elegante de Nome e Status',
        description: 'Corrigida a tipografia do rodapé para dispor o nome de exibição e o sub-status ("Online", "Ausente", etc.) em linhas separadas e bem alinhadas, além do ponto circular de status no avatar.'
      },
      {
        icon: '🎮',
        badge: 'JOGOS',
        title: 'Presença Gamer Contínua e Persistente',
        description: 'O card de jogo ativo (como Valorant) agora se mantém persistente mesmo após recarregar a interface, com re-sincronização instantânea e atualização de tempo de partida.'
      }
    ]
  },
  {
    version: '0.32.0',
    title: 'Echo v0.32.0 - Detecção Automática de Jogos, Mini Overlay Gamer & Mensagens Salvas',
    date: '10 de Setembro de 2026',
    tagline: 'Detecção ao vivo dos seus jogos no Windows com tempo de partida, Mini Overlay flutuante com indicador de voz para jogar sem Alt+Tab e salvamento de mensagens importantes com estrela.',
    isLatest: false,
    highlights: [
      {
        icon: '🎮',
        badge: 'JOGOS',
        title: 'Detecção Automática de Jogos (Rich Presence Real)',
        description: 'O Echo detecta seus jogos abertos no Windows (como Valorant, CS2, League of Legends, GTA V, Minecraft e outros) e exibe seu status com tempo de partida para todos os seus amigos.'
      },
      {
        icon: '🪟',
        badge: 'OVERLAY',
        title: 'Mini Overlay Flutuante (Picture-in-Picture)',
        description: 'Uma janela compacta e translúcida que fica sempre no topo por cima dos seus jogos, mostrando quem está falando na chamada com anel verde luminoso e controles rápidos.'
      },
      {
        icon: '⭐',
        badge: 'FAVORITOS',
        title: 'Mensagens Salvas com Estrela',
        description: 'Guarde links, estratégias, prints, áudios e anotações com apenas um clique em uma aba privada de acesso rápido com filtros e busca.'
      },
      {
        icon: '⚡',
        badge: 'ATALHOS',
        title: 'Acesso Rápido na Barra Superior e Chamadas',
        description: 'Novo botão de Mensagens Salvas na barra de navegação com contador e botão de ativação do Mini Overlay diretamente no painel de voz.'
      }
    ]
  },
  {
    version: '0.31.0',
    title: 'Echo v0.31.0 - Mensagens de Voz Modernas, Exclusão de Mensagens & Visual Dinâmico',
    date: '10 de Setembro de 2026',
    tagline: 'Novo player de áudio com ondas sonoras, envio de mensagens de voz em conversas privadas, exclusão de mensagens enviadas e novas animações táteis na barra de navegação.',
    isLatest: false,
    highlights: [
      {
        icon: '🎵',
        badge: 'NOVIDADE',
        title: 'Player Moderno com Ondas Sonoras',
        description: 'Visual totalmente renovado para mensagens de áudio com ondas sonoras dinâmicas, controle de velocidade de reprodução (1x, 1.5x, 2x) e design limpo sem emojis antigos.'
      },
      {
        icon: '💬',
        badge: 'PRIVADO',
        title: 'Áudios nas Conversas Privadas',
        description: 'Agora você pode gravar e enviar mensagens de voz diretamente nas conversas privadas com seus amigos, com barra de gravação e temporizador em tempo real.'
      },
      {
        icon: '🗑️',
        badge: 'MENSAGENS',
        title: 'Excluir Mensagens Enviadas',
        description: 'Enviou algo por engano? Agora você pode apagar mensagens de texto e áudio tanto nos canais dos servidores quanto nas conversas diretas com facilidade.'
      },
      {
        icon: '✨',
        badge: 'VISUAL',
        title: 'Interface Mais Viva com Animações',
        description: 'A barra superior, os ícones de servidores e as ações do canal agora respondem com animações suaves ao passar o mouse e clicar, dando mais vida ao aplicativo.'
      },
      {
        icon: '👥',
        badge: 'COMUNIDADE',
        title: 'Convidar Amigos para o Servidor',
        description: 'Adicione seus amigos da lista diretamente ao seu servidor de forma simples e rápida, sem precisar copiar e colar códigos manuais.'
      }
    ]
  },
  {
    version: '0.30.0',
    title: 'Echo v0.30.0 - Convites Nativos (echo://) & Membros em Chamadas',
    date: '09 de Setembro de 2026',
    tagline: 'Links de convite reais com abertura direta no aplicativo Echo e código de acesso, sincronização imediata de membros em chamadas com mais de 3 pessoas e faixa de participantes ao vivo durante transmissões de tela.',
    isLatest: false,
    highlights: [
      {
        icon: '🔗',
        badge: 'CONVITES',
        title: 'Links de Convite Reais (echo://)',
        description: 'Os links de convite agora utilizam o protocolo nativo echo:// com código de espaço copiado automaticamente. Diga adeus aos links quebrados ou sites externos!'
      },
      {
        icon: '👥',
        badge: 'CHAMADAS',
        title: 'Membros Sempre Visíveis (4+ Participantes)',
        description: 'Sincronização imediata de participantes mesclando LiveKit WebRTC e Supabase Presence. Nunca mais perca ninguém de vista ao entrar em chamadas cheias!'
      },
      {
        icon: '📺',
        badge: 'STREAMING',
        title: 'Faixa de Participantes em Transmissões',
        description: 'Assista a transmissões de tela cheia sem perder os avatares dos amigos na chamada. Uma faixa interativa mantém todos os membros visíveis estilo Discord.'
      },
      {
        icon: '⚡',
        badge: 'ESTABILIDADE',
        title: 'Conexão Instantânea de Voz',
        description: 'Correção na geração de tokens do processo nativo para que a conexão com o servidor de áudio seja estabelecida com zero atraso.'
      }
    ]
  },
  {
    version: '0.3.2',
    title: 'Echo v0.3.2 - Otimização de Transmissão (Zero Lag) & Amizades',
    date: '09 de Setembro de 2026',
    tagline: 'Transmissão ultra-leve sem perda de FPS em jogos (H.264 GPU Zero-Copy & Fim do Simulcast), adicione amigos direto do card de membro, convites de canal e chat privado estilo Discord.',
    isLatest: false,
    highlights: [
      {
        icon: '⚡',
        badge: 'DESEMPENHO',
        title: 'Transmissão sem Queda de FPS (NVENC/GPU)',
        description: 'Codificação acelerada por hardware H.264 via GPU e fim do simulcast em transmissões de tela. Chega de quedas bruscas de FPS ou engasgos no Valorant e CS2!'
      },
      {
        icon: '⏸️',
        badge: 'ECONOMIA',
        title: 'Pausa Inteligente de Preview Local',
        description: 'A pré-visualização da sua própria transmissão é pausada automaticamente durante o jogo para liberar 100% de processamento da GPU.'
      },
      {
        icon: '👥',
        badge: 'SOCIAL',
        title: 'Adicionar Amigo Direto do Perfil',
        description: 'Adicione pessoas à sua lista de amigos diretamente ao clicar no nome ou card de qualquer membro do servidor.'
      },
      {
        icon: '🔗',
        badge: 'CONVITES',
        title: 'Convites por Canal com Conexão de Áudio',
        description: 'Compartilhe links diretos de canais (texto ou voz). Ao clicar, o convidado entra direto na chamada do canal sem erros.'
      }
    ]
  },
  {
    version: '0.3.1',
    title: 'Echo v0.3.1 - Convites por Link, Cargos Padrão & Efeitos Sonoros',
    date: '09 de Setembro de 2026',
    tagline: 'Links de convite direto estilo Discord, cargo padrão automático para novos membros, detecção nativa de jogos ativos, sons de chamada e botões táteis animados.',
    isLatest: false,
    highlights: [
      {
        icon: '🔗',
        badge: 'CONVITES',
        title: 'Convites por Link Direto (Estilo Discord)',
        description: 'Compartilhe links diretos (echo://invite/...) ou copie o código direto para entrar com 1 clique.'
      },
      {
        icon: '🛡️',
        badge: 'GESTÃO',
        title: 'Cargo Padrão Automático',
        description: 'Defina um cargo padrão nas configurações do espaço para atribuí-lo instantaneamente a qualquer usuário que entrar.'
      },
      {
        icon: '🎮',
        badge: 'DETECÇÃO',
        title: 'Filtro Nativo de Jogos Ativos',
        description: 'Detecção Win32 inteligente em primeiro plano que elimina falsos-positivos de jogos em segundo plano (como Roblox fechado).'
      },
      {
        icon: '🔊',
        badge: 'ÁUDIO',
        title: 'Sons de Entrada e Saída de Chamadas',
        description: 'Efeitos sonoros nítidos avisam quando amigos entram ou saem da chamada de voz em canais ou DMs 1v1.'
      },
      {
        icon: '✨',
        badge: 'VISUAL',
        title: 'Botões Táteis & Indicadores Duplos',
        description: 'Botões de ação de amigos vivos com hover neon, e exibição simultânea de microfone mutado e fone ensurdecido.'
      }
    ]
  },
  {
    version: '0.23.29',
    title: 'Echo v0.23.29 - Topbar Suave, Controles Integrados & Telas Fluídas',
    date: '09 de Setembro de 2026',
    tagline: 'Animação e recolhimento sincronizado da topbar, controles de janela dinâmicos, novo botão fechar minimalista e preenchimento total das telas de Amigos e Ajustes.',
    isLatest: false,
    highlights: [
      {
        icon: '✨',
        badge: 'INTERFACE',
        title: 'Animação Suave da Barra Superior',
        description: 'Transição ultra suave ao recolher e exibir a barra superior, garantindo que os botões de controle acompanhem perfeitamente o movimento.'
      },
      {
        icon: '📐',
        badge: 'RESPONSIVIDADE',
        title: 'Expansão Total das Telas',
        description: 'As telas de Amigos e Ajustes agora ocupam 100% da área útil dinamicamente, sem deixar espaços vazios quando a barra superior se recolhe.'
      },
      {
        icon: '🎯',
        badge: 'USABILIDADE',
        title: 'Botão Fechar Reativo & Gestão de Espaços',
        description: 'Novo botão de fechar modal minimalista no estilo Discord com resposta de clique instantânea e seleção intuitiva de integrantes.'
      }
    ]
  },
  {
    version: '0.23.28',
    title: 'Correção de Detecção de Jogos e Presença Rica',
    date: '08 de Setembro de 2026',
    tagline: 'Filtro inteligente de processos do sistema operacional para evitar falsos-positivos na atividade de jogos.',
    isLatest: false,
    highlights: [
      {
        icon: '🎮',
        badge: 'RICH PRESENCE',
        title: 'Detecção Precisa de Jogos',
        description: 'Eliminamos falsos-positivos onde serviços do sistema (como TrustedInstaller do Windows) eram confundidos com jogos.'
      },
      {
        icon: '⚡',
        badge: 'DESEMPENHO',
        title: 'Filtro de Sessões do Sistema',
        description: 'Processos de segundo plano e serviços da Sessão 0 são ignorados automaticamente pela rotina de escaneamento.'
      }
    ]
  },
  {
    version: '0.23.27',
    title: 'Modernização de Servidores e Sincronização em Tempo Real',
    date: '08 de Setembro de 2026',
    tagline: 'Configurações de servidores totalmente renovadas, sincronização multi-usuário de cargos em tempo real e nova interface com barra flutuante de alterações.',
    isLatest: false,
    highlights: [
      {
        icon: '🛡️',
        badge: 'CARGOS & PERMISSÕES',
        title: 'Sincronização Multi-usuário em Tempo Real',
        description: 'Cargos e permissões agora são sincronizados instantaneamente entre todos os membros do servidor via Supabase Realtime.'
      },
      {
        icon: '🎨',
        badge: 'VISÃO GERAL',
        title: 'Barra Flutuante e Live Preview',
        description: 'Barra animada para salvar ou redefinir alterações pendentes, seletor visual de banners e card de pré-visualização ao vivo do servidor.'
      },
      {
        icon: '👥',
        badge: 'MEMBROS',
        title: 'Gestão Rápida com Popover',
        description: 'Atribua cargos com facilidade através do novo menu popover interativo e badges coloridos com remoção rápida.'
      },
      {
        icon: '💬',
        badge: 'MODERAÇÃO',
        title: 'Permissões Categorizadas e Prévia de Chat',
        description: 'Visualize na hora como as mensagens do cargo aparecerão no chat e configure permissões organizadas por categorias com switches modernos.'
      }
    ]
  },
  {
    version: '0.23.26',
    title: 'Melhorias de Usabilidade, PTT Instantâneo e Transmissão Precisa',
    date: '07 de Setembro de 2026',
    tagline: 'Configuração reativa de Push-to-Talk sem recarregar telas, leitura dinâmica e fiel de FPS na transmissão e interface de inventário e configurações renovada.',
    isLatest: false,
    highlights: [
      {
        icon: '🎙️',
        badge: 'VOZ & ÁUDIO',
        title: 'Push-to-Talk 100% Reativo',
        description: 'Alterne entre detecção automática e PTT com tecla gamer sem recarregar a janela ou perder o foco das configurações.'
      },
      {
        icon: '🖥️',
        badge: 'TRANSMISSÃO',
        title: 'Taxa de Quadros Fiel e Dinâmica',
        description: 'O medidor de transmissão agora exibe com precisão o FPS real da sua captura (30 FPS para navegadores e 60 FPS para jogos).'
      },
      {
        icon: '🎒',
        badge: 'INVENTÁRIO & LOJA',
        title: 'Visual Modernizado e Limpo',
        description: 'Ícones vetoriais coloridos nas abas, botões de ação sem emojis desnecessários e navegação simplificada sem banners redundantes.'
      },
      {
        icon: '⚡',
        badge: 'SISTEMA',
        title: 'Interface Minimalista e Polida',
        description: 'Barra superior limpa com foco em navegação e botões de fechamento refinados.'
      }
    ]
  }
]
