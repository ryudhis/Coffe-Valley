import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(userId, password)
      navigate('/')
    } catch {
      setError('Invalid User ID or Password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-coffee-100 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-coffee-800 mb-4">
            <svg className="w-7 h-7 text-coffee-100" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2,21V19H20V21H2M20,8V5H18V8H20M20,3A2,2 0 0,1 22,5V8A2,2 0 0,1 20,10H18V13A4,4 0 0,1 14,17H8A4,4 0 0,1 4,13V3H20M16,5H6V13A2,2 0 0,0 8,15H14A2,2 0 0,0 16,13V5Z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-coffee-900 tracking-tight">Coffee Valley</h1>
          <p className="text-coffee-500 mt-1 text-sm">Internal Management Portal</p>
        </div>

        <div className="bg-white border border-coffee-200 rounded-xl p-8 shadow-sm">
          <h2 className="text-lg font-semibold text-coffee-900 mb-6">Sign In</h2>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-userid" className="block text-sm font-medium text-coffee-700 mb-1.5">
                User ID
              </label>
              <input
                type="text"
                id="login-userid"
                value={userId}
                onChange={e => setUserId(e.target.value)}
                required
                autoFocus
                placeholder="Enter your User ID"
                className="w-full px-3 py-2.5 rounded-lg border border-coffee-300 text-coffee-900 placeholder:text-coffee-400 focus:outline-none focus:ring-2 focus:ring-coffee-500/40 focus:border-coffee-500 transition-colors text-sm"
              />
            </div>
            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-coffee-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                id="login-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
                className="w-full px-3 py-2.5 rounded-lg border border-coffee-300 text-coffee-900 placeholder:text-coffee-400 focus:outline-none focus:ring-2 focus:ring-coffee-500/40 focus:border-coffee-500 transition-colors text-sm"
              />
            </div>
            <button
              type="submit"
              id="login-submit"
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-lg bg-coffee-800 text-white font-semibold text-sm hover:bg-coffee-700 focus:outline-none focus:ring-2 focus:ring-coffee-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer mt-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
