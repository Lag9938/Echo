import { useState, type FormEvent } from 'react'
import { supabase } from '../../lib/supabase'
import { WindowControls } from '../navigation/WindowControls'
import { PASSWORD_RECOVERY_URL } from '../../lib/passwordRecovery'
import { authErrorMessage } from '../../lib/authMessages'
import { AuthBat, type BatEyes } from './AuthBat'

type AuthMode = 'login' | 'signup' | 'recover'

const COPY: Record<AuthMode, { title: string; subtitle: string; submit: string; switchLead: string; switchLabel: string }> = {
  login: {
    title: 'Chega mais.',
    subtitle: 'Entre para ver quem está na call.',
    submit: 'Entrar',
    switchLead: 'Primeira vez aqui?',
    switchLabel: 'Criar conta'
  },
  signup: {
    title: 'Puxa uma cadeira.',
    subtitle: 'Crie sua conta e junte a turma.',
    submit: 'Criar conta',
    switchLead: 'Já tem uma conta?',
    switchLabel: 'Entrar'
  },
  recover: {
    title: 'Acontece.',
    subtitle: 'Informe o e-mail da sua conta e enviaremos um link para criar uma senha nova.',
    submit: 'Enviar link',
    switchLead: 'Lembrou a senha?',
    switchLabel: 'Voltar'
  }
}

export function Auth() {
  const [mode, setMode] = useState<AuthMode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [typing, setTyping] = useState<'text' | 'password' | null>(null)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  // Coral para quem chega pela primeira vez; escuro só para quem já usa o app no tema escuro
  const [dark] = useState(() => localStorage.getItem('echo-theme') === 'aurora-dark')

  const goTo = (next: AuthMode, nextNotice = '') => {
    setMode(next)
    setNotice(nextNotice)
    setPassword('')
    setShowPassword(false)
    setTyping(null)
  }

  async function submit(event: FormEvent) {
    event.preventDefault(); if (!supabase) return
    setBusy(true); setNotice('')
    try {
      if (mode === 'signup') {
        const { error, data } = await supabase.auth.signUp({ email, password, options: { data: { display_name: name } } })
        if (error) setNotice(authErrorMessage(error))
        else if (!data.session) setNotice('Conta criada! Faça login para acessar.')
      } else if (mode === 'recover') {
        // O link do e-mail abre a página de recuperação no navegador (veja lib/passwordRecovery.ts)
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: PASSWORD_RECOVERY_URL })
        if (error) setNotice(authErrorMessage(error))
        // A resposta é a mesma exista ou não a conta, para ninguém descobrir quais e-mails têm cadastro
        else goTo('login', 'Se existir uma conta com esse e-mail, o link chega em instantes (veja também o spam). Abra o link, crie a senha nova e volte aqui para entrar.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) setNotice(authErrorMessage(error))
      }
    } catch (error) {
      setNotice(authErrorMessage(error as { message?: string }))
    }
    setBusy(false)
  }

  const copy = COPY[mode]
  const eyes: BatEyes = typing === 'password' && !showPassword ? 'shut' : typing ? 'open' : 'wink'
  const watch = (field: 'text' | 'password') => ({ onFocus: () => setTyping(field), onBlur: () => setTyping(null) })

  return (
    <main className={`auth-page ${dark ? 'is-dark' : 'is-light'}`}>
      <header className="auth-titlebar">
        <div className="auth-titlebar-drag" />
        <WindowControls isQuitOnClose />
      </header>

      <aside className="auth-brand">
        <AuthBat eyes={eyes} />
        <div className="auth-lockup">
          <span className="auth-wordmark">echo</span>
          <span className="auth-tagline">fala que a turma ouve</span>
        </div>
      </aside>

      <section className="auth-panel">
        <div className="auth-box">
          <h1>{copy.title}</h1>
          <p>{copy.subtitle}</p>
          <form onSubmit={submit}>
            {mode === 'signup' && (
              <label className="auth-field">
                Como te chamam?
                <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" minLength={2} required {...watch('text')} />
              </label>
            )}
            <label className="auth-field">
              E-mail
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required {...watch('text')} />
            </label>
            {mode !== 'recover' && (
              <div className="auth-field">
                <label htmlFor="auth-password">Senha</label>
                <div className="auth-password">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    minLength={6}
                    required
                    {...watch('password')}
                  />
                  <button type="button" className="auth-reveal" aria-pressed={showPassword} onClick={() => setShowPassword((v) => !v)}>
                    {showPassword ? 'Ocultar' : 'Mostrar'}
                  </button>
                </div>
              </div>
            )}
            {mode === 'login' && (
              <button type="button" className="auth-forgot" onClick={() => goTo('recover')}>
                Esqueci minha senha
              </button>
            )}
            {notice && <div className="auth-notice" role="status">{notice}</div>}
            <button className="auth-submit" disabled={busy}>{busy ? 'Aguarde…' : copy.submit}</button>
          </form>
          <div className="auth-switch-row">
            <span>{copy.switchLead}</span>
            <button type="button" className="auth-switch" onClick={() => goTo(mode === 'login' ? 'signup' : 'login')}>
              {copy.switchLabel}
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
