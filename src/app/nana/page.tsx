import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Heart, BookHeart } from 'lucide-react'

function formatDateNice(dateStr: string) {
  const date = new Date(dateStr + 'T12:00:00')
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

function formatTimeNice(timeStr: string) {
  const [h, m] = timeStr.split(':')
  const d = new Date()
  d.setHours(+h, +m)
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export default async function NanaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (!profile) redirect('/onboarding')

  const { data: dinners } = await supabase
    .from('dinner_events')
    .select('*, host:profiles(*)')
    .gte('date', new Date().toISOString().split('T')[0])
    .order('date', { ascending: true })

  const nextDinner = dinners?.[0]
  const upcomingDinners = dinners?.slice(1) || []

  return (
    <div className="min-h-screen bg-amber-50">
      <div className="max-w-lg mx-auto p-6">
        {/* Header */}
        <div className="text-center pt-6 mb-8">
          <div className="flex justify-center mb-2">
            <Heart className="w-10 h-10 text-orange-500 fill-orange-300" />
          </div>
          <h1 className="text-3xl font-bold text-orange-900">
            Hi {profile.name}! 💕
          </h1>
          <p className="text-orange-600 text-lg mt-1">Your family loves you</p>
        </div>

        {/* Next Dinner - Hero Card */}
        {nextDinner ? (
          <div className="bg-orange-600 text-white rounded-3xl p-6 mb-6 shadow-lg">
            <p className="text-orange-200 text-lg font-medium mb-2 tracking-wide uppercase">Your Next Visitor</p>
            <p className="text-5xl font-bold mb-4">{(nextDinner.host as any)?.name}</p>
            <div className="bg-orange-500 rounded-2xl p-4 space-y-2">
              <p className="text-2xl font-semibold">{formatDateNice(nextDinner.date)}</p>
              <p className="text-2xl">at {formatTimeNice(nextDinner.time)}</p>
              {nextDinner.meal_description && (
                <p className="text-orange-100 text-xl mt-3 pt-3 border-t border-orange-400">
                  🍽️ {nextDinner.meal_description}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-8 mb-6 text-center shadow-sm border border-amber-100">
            <p className="text-2xl text-orange-400">No dinners scheduled yet.</p>
            <p className="text-lg text-orange-300 mt-2">Check back soon! 💕</p>
          </div>
        )}

        {/* More upcoming */}
        {upcomingDinners.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-bold text-orange-900 mb-3">More Visits Coming</h2>
            <div className="space-y-3">
              {upcomingDinners.map((dinner) => (
                <div key={dinner.id} className="bg-white rounded-2xl p-4 shadow-sm border border-amber-100">
                  <p className="text-xl font-bold text-orange-900">{(dinner.host as any)?.name}</p>
                  <p className="text-lg text-gray-600">{formatDateNice(dinner.date)} at {formatTimeNice(dinner.time)}</p>
                  {dinner.meal_description && (
                    <p className="text-base text-gray-500 mt-1">🍽️ {dinner.meal_description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Memory book link */}
        <Link
          href="/nana/memories"
          className="flex items-center justify-center gap-3 w-full bg-white border-2 border-orange-200 text-orange-700 py-5 rounded-2xl font-semibold text-xl hover:bg-orange-50 transition-colors shadow-sm"
        >
          <BookHeart className="w-7 h-7" />
          View Our Memory Book
        </Link>

        {/* Profile link */}
        <div className="text-center mt-6">
          <Link href="/profile" className="text-orange-500 text-base underline">My Profile &amp; Settings</Link>
        </div>
      </div>
    </div>
  )
}
