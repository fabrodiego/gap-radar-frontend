import { useState } from 'react'
import { api } from './api'

export function Login({ onEntrou }: { onEntrou: () => void }) {
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function entrar(e: React.FormEvent) {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    try {
      await api.login(senha)
      onEntrou()
    } catch (err) {
      const m = (err as Error).message
      setErro(m.includes('429') ? 'Muitas tentativas. Aguarde 10 min.' : m.includes('401') ? 'Senha incorreta.' : m)
      setSenha('')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="login">
      <form className="login-card" onSubmit={entrar}>
        <img src="/logo-gapradar.svg" alt="" className="login-logo" />
        <h1>GapRadar</h1>
        <label htmlFor="senha">Senha</label>
        <input
          id="senha"
          type="password"
          autoComplete="current-password"
          autoFocus
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
        {erro && (
          <p className="perfil-erro" role="alert">
            {erro}
          </p>
        )}
        <button className="btn primario" type="submit" disabled={enviando || senha === ''}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  )
}
