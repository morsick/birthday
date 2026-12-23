import { useState } from 'react'
import { isSignedIn, signIn, signOut } from './auth'
import Quiz from './Quiz'

export default function QuizPage() {
  const [authed, setAuthed] = useState(isSignedIn)

  return (
    <div className="page-shell">
      <div className="stars" aria-hidden="true" />
      <div className="stars stars-twinkle" aria-hidden="true" />
      <div className="glow glow-left" aria-hidden="true" />
      <div className="glow glow-right" aria-hidden="true" />

      <main className="layout">
        {authed ? (
          <Quiz
            onSignOut={() => {
              signOut()
              setAuthed(false)
            }}
          />
        ) : (
          <Login onSuccess={() => setAuthed(true)} />
        )}
      </main>
    </div>
  )
}

function Login({ onSuccess }) {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    const ok = await signIn(login, password).catch(() => false)
    setBusy(false)
    if (ok) {
      onSuccess()
    } else {
      setError(true)
      setPassword('')
    }
  }

  return (
    <form className="quiz-card quiz-login panel" onSubmit={submit}>
      <p className="kicker">✦ Вход ✦</p>
      <h2 className="quiz-heading">Только для посвящённых</h2>

      <label className="quiz-field">
        <span className="detail-label">Логин</span>
        <input
          type="text"
          value={login}
          onChange={(e) => {
            setLogin(e.target.value)
            setError(false)
          }}
          autoComplete="username"
          autoCapitalize="none"
          autoFocus
          required
        />
      </label>

      <label className="quiz-field">
        <span className="detail-label">Пароль</span>
        <input
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            setError(false)
          }}
          autoComplete="current-password"
          required
        />
      </label>

      <p className="quiz-error" role="alert">
        {error ? 'Неверный логин или пароль' : ''}
      </p>

      <button type="submit" className="action action-filled quiz-wide" disabled={busy}>
        Войти
      </button>
    </form>
  )
}
