import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const login = useAuthStore((state) => state.login)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Demo login - in production, this would call your API
    if (email && password) {
      login(
        { id: '1', email, firstName: 'Demo', lastName: 'User' },
        'demo-token'
      )
    } else {
      setError('Please enter email and password')
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Tax Write-Off Tracker</h1>
        <p className="subtitle">Track your charitable donations</p>

        <form onSubmit={handleSubmit}>
          {error && <div className="error">{error}</div>}

          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>

          <button type="submit" className="btn-primary">
            Sign In
          </button>
        </form>

        <p className="auth-link">
          Don't have an account? <Link to="/signup">Sign Up</Link>
        </p>
      </div>
    </div>
  )
}
