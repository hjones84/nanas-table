'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Users } from 'lucide-react'

export default function OnboardingPage() {
  const [name, setName] = useState('')
  const [role, setRole] = useState<'family' | 'nana' | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!role) { setError('Please select your role'); return }
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }
    const { error } = await supabase.from('profiles').insert({
      id: user.id,
      name,
      role,
    })
    if (error) { setError(error.message); setLoading(false); return }
    router.push('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-amber-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-orange-900">Welcome to Nana&apos;s Table!</h1>
          <p className="text-orange-700 mt-1">Let&apos;s set up your profile</p>
        </div>
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="e.g. Marcus"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Who are you?</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('family')}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                    role === 'family'
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-orange-300'
                  }`}
                >
                  <Users className="w-8 h-8 text-orange-600" />
                  <span className="text-sm font-medium text-gray-700">Family Member</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('nana')}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                    role === 'nana'
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-orange-300'
                  }`}
                >
                  <span className="text-4xl">👵</span>
                  <span className="text-sm font-medium text-gray-700">I&apos;m Nana</span>
                </button>
              </div>
            </div>
            {error && <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">{error}</p>}
            <button
              type="submit"
              disabled={loading || !name || !role}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-semibold transition-colors disabled:opacity-60"
            >
              {loading ? 'Setting up...' : "Let's Go!"}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
