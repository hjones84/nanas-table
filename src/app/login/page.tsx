'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { UtensilsCrossed, Heart } from 'lucide-react'

export default function LoginPage() {
  const [tab, setTab] = useState<'signin' | 'signup' | 'forgot'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setLoading(false); return }
    router.push('/')
    router.refresh()
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/onboarding` }
    })
    if (error) { setError(error.message); setLoading(false); return }
    setMessage('Account created! Check your email to confirm, then sign in.')
    setLoading(false)
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) { setError(error.message); setLoading(false); return }
    setMessage('Check your email for a link to reset your password.')
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-amber-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <div className="bg-orange-600 rounded-full p-4">
              <UtensilsCrossed className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-orange-900">Nana&apos;s Table</h1>
          <p className="text-orange-700 mt-1 flex items-center justify-center gap-1">
            Keeping family close, one dinner at a time <Heart className="w-4 h-4 fill-orange-400 text-orange-400" />
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          {tab !== 'forgot' && (
            <div className="flex rounded-xl bg-amber-100 p-1 mb-6">
              {(['signin', 'signup'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => { setTab(t); setError(''); setMessage('') }}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                    tab === t ? 'bg-white shadow text-orange-900' : 'text-orange-700'
                  }`}
                >
                  {t === 'signin' ? 'Sign In' : 'Create Account'}
                </button>
              ))}
            </div>
          )}

          {tab === 'forgot' && (
            <div className="mb-6">
              <h2 className="text-lg font-bold text-orange-900">Reset Your Password</h2>
              <p className="text-sm text-gray-500 mt-1">Enter your email and we&apos;ll send you a link to set a new password.</p>
            </div>
          )}

          <form onSubmit={tab === 'signin' ? handleSignIn : tab === 'signup' ? handleSignUp : handleForgotPassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="you@email.com"
              />
            </div>
            {tab !== 'forgot' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="••••••••"
                />
              </div>
            )}
            {tab === 'signin' && (
              <button
                type="button"
                onClick={() => { setTab('forgot'); setError(''); setMessage('') }}
                className="text-sm text-orange-600 hover:text-orange-700 -mt-2"
              >
                Forgot your password?
              </button>
            )}
            {error && <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">{error}</p>}
            {message && <p className="text-green-700 text-sm bg-green-50 p-3 rounded-lg">{message}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-semibold transition-colors disabled:opacity-60"
            >
              {loading ? 'Loading...' : tab === 'signin' ? 'Sign In' : tab === 'signup' ? 'Create Account' : 'Send Reset Link'}
            </button>
            {tab === 'forgot' && (
              <button
                type="button"
                onClick={() => { setTab('signin'); setError(''); setMessage('') }}
                className="w-full text-sm text-gray-500 hover:text-gray-700"
              >
                Back to Sign In
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
