import test from 'node:test'
import assert from 'node:assert/strict'

// config.js encerra o processo se faltar variável obrigatória — define valores de mentira antes do import
process.env.LIVEKIT_URL = 'wss://example.invalid'
process.env.LIVEKIT_API_KEY = 'k'
process.env.LIVEKIT_API_SECRET = 's'
process.env.SUPABASE_URL = 'https://example.invalid'
process.env.SUPABASE_SERVICE_ROLE_KEY = 'k'
process.env.BOT_AUTHOR_ID = '00000000-0000-4000-8000-000000000000'

const {
  describePlayError,
  ytdlpBaseArgs,
  FAST_YOUTUBE_ARGS,
  FALLBACK_YOUTUBE_ARGS,
  cleanTarget,
  buildFallbackAttempts
} = await import('../src/audioPipeline.js')
const { config } = await import('../src/config.js')

const BOT_CHECK = new Error(
  'WARNING: [youtube] No title found in player responses; falling back to title from initial data.\n' +
  'ERROR: [youtube] abc: Sign in to confirm you’re not a bot. Use --cookies-from-browser or --cookies'
)

test('bloqueio anti-robô do YouTube vira mensagem clara para o administrador', () => {
  const msg = describePlayError(BOT_CHECK, 'https://youtu.be/abc')
  assert.match(msg, /YouTube bloqueou/)
  assert.match(msg, /cookies/)
  assert.doesNotMatch(msg, /WARNING/)
})

test('falha ao entrar na sala tem mensagem própria', () => {
  const err = new Error('boom')
  err.stage = 'join'
  assert.match(describePlayError(err, 'x'), /entrar no canal de voz/)
})

test('yt-dlp ausente é explicado', () => {
  assert.match(describePlayError(new Error('yt-dlp não encontrado (verifique...)'), 'x'), /não está instalado/)
})

test('outros erros mostram só a primeira linha ERROR: e a consulta', () => {
  const err = new Error('WARNING: algo\nERROR: [youtube] id: Video unavailable\nlinha extra')
  const msg = describePlayError(err, 'minha música')
  assert.match(msg, /minha música/)
  assert.match(msg, /Video unavailable/)
  assert.doesNotMatch(msg, /linha extra/)
  assert.doesNotMatch(msg, /WARNING/)
})

test('ytdlpBaseArgs inclui cookies e argumentos extras configurados', () => {
  config.ytdlpFastYoutube = false
  config.ytdlpCookiesFile = ''
  config.ytdlpExtraArgs = []
  assert.deepEqual(ytdlpBaseArgs(), ['--no-playlist', '--playlist-items', '1'])

  config.ytdlpCookiesFile = '/opt/echo/cookies.txt'
  config.ytdlpExtraArgs = ['--extractor-args', 'youtube:player_client=tv']
  assert.deepEqual(ytdlpBaseArgs(), ['--no-playlist', '--playlist-items', '1', '--cookies', '/opt/echo/cookies.txt', '--extractor-args', 'youtube:player_client=tv'])
})

test('modo rápido do YouTube pula o anúncio (sem a espera de 3 a 6 s) e os argumentos do administrador vêm depois', () => {
  config.ytdlpFastYoutube = true
  config.ytdlpCookiesFile = '/opt/echo/cookies.txt'
  config.ytdlpExtraArgs = ['--extractor-args', 'youtube:player_client=tv']
  const args = ytdlpBaseArgs()
  assert.deepEqual(args.slice(0, 6), ['--no-playlist', '--playlist-items', '1', '--cookies', '/opt/echo/cookies.txt', '--extractor-args'])
  assert.equal(args[6], FAST_YOUTUBE_ARGS)
  assert.match(FAST_YOUTUBE_ARGS, /use_ad_playback_context=true/)
  assert.deepEqual(args.slice(7), ['--extractor-args', 'youtube:player_client=tv'])
})

test('describePlayError também reconhece cookies expirados/rotacionados', () => {
  const rotated = new Error('ERROR: The provided YouTube account cookies are no longer valid. They have likely been rotated in the browser')
  const msg = describePlayError(rotated, 'https://youtu.be/xyz')
  assert.match(msg, /YouTube bloqueou/)
  assert.match(msg, /PO Token/)
})

test('cleanTarget preserva scsearch1: e ytsearch1: sem duplicar prefixo', () => {
  assert.equal(cleanTarget('scsearch1:daft punk'), 'scsearch1:daft punk')
  assert.equal(cleanTarget('ytsearch1:lofi'), 'ytsearch1:lofi')
  assert.equal(cleanTarget('bohemian rhapsody'), 'ytsearch1:bohemian rhapsody')
})

test('ytdlpBaseArgs aceita opções para pular cookies expirados e usar cliente alternativo', () => {
  config.ytdlpFastYoutube = true
  config.ytdlpCookiesFile = '/opt/echo/cookies.txt'
  config.ytdlpExtraArgs = ['--extractor-args', 'youtube:player_client=tv']

  const args = ytdlpBaseArgs({
    skipCookies: true,
    skipFastYoutube: true,
    skipExtraArgs: true,
    extractorArgs: FALLBACK_YOUTUBE_ARGS
  })
  assert.deepEqual(args, ['--no-playlist', '--playlist-items', '1', '--extractor-args', FALLBACK_YOUTUBE_ARGS])
})

test('buildFallbackAttempts gera cliente alternativo do YouTube e fallback SoundCloud com título + autor', () => {
  const attempts = buildFallbackAttempts(
    {
      title: 'Instant Crush',
      author: 'Daft Punk',
      webpageUrl: 'https://www.youtube.com/watch?v=a5uQMwRMHcs',
      source: 'youtube'
    },
    'https://www.youtube.com/watch?v=a5uQMwRMHcs'
  )

  assert.equal(attempts.length, 2)
  assert.equal(attempts[0].label, 'youtube-alt')
  assert.equal(attempts[0].source, 'youtube')
  assert.equal(attempts[0].options.skipCookies, true)
  assert.equal(attempts[0].options.extractorArgs, FALLBACK_YOUTUBE_ARGS)

  assert.equal(attempts[1].label, 'soundcloud')
  assert.equal(attempts[1].source, 'soundcloud')
  assert.equal(attempts[1].target, 'scsearch1:Instant Crush Daft Punk')
})

test('buildFallbackAttempts não duplica autor quando já está no título e ignora quando já é SoundCloud', () => {
  const yt = buildFallbackAttempts(
    {
      title: 'Daft Punk - Instant Crush',
      author: 'Daft Punk',
      webpageUrl: 'https://youtu.be/a5uQMwRMHcs',
      source: 'youtube'
    },
    'https://youtu.be/a5uQMwRMHcs'
  )
  assert.equal(yt[1].target, 'scsearch1:Daft Punk - Instant Crush')

  const sc = buildFallbackAttempts(
    {
      title: 'Instant Crush',
      webpageUrl: 'https://soundcloud.com/daftpunk/instant-crush',
      source: 'soundcloud'
    },
    'https://soundcloud.com/daftpunk/instant-crush'
  )
  assert.deepEqual(sc, [])
})
