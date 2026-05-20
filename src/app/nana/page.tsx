import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Heart, BookHeart, ShoppingCart } from 'lucide-react'
import ShoppingList from '@/components/ShoppingList'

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

function getDaysUntil(dateStr: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr + 'T00:00:00')
  return Math.round((target.getTime() - today.getTime()) / 86400000)
}

export default async function NanaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (!profile) redirect('/onboarding')

  const [
    { data: dinners },
    { data: prefs },
    { data: shoppingItems },
  ] = await Promise.all([
    supabase
      .from('dinner_events')
      .select('*, host:profiles(*)')
      .gte('date', new Date().toISOString().split('T')[0])
      .order('date', { ascending: true }),
    supabase
      .from('nana_preferences')
      .select('thinking_of_you')
      .eq('id', '00000000-0000-0000-0000-000000000001')
      .single(),
    supabase
      .from('shopping_items')
      .select('*')
      .order('created_at', { ascending: true }),
  ])

  const nextDinner = dinners?.[0]
  const upcomingDinners = dinners?.slice(1) || []

  const today = new Date().toISOString().split('T')[0]
  const toy = prefs?.thinking_of_you
  const thinkingSenders: string[] = toy?.date === today ? toy.senders : []

  const daysUntil = nextDinner ? getDaysUntil(nextDinner.date) : null

  return (
    <div className="min-h-screen bg-amber-50">
      <div className="max-w-lg mx-auto p-6 pb-12">
        {/* Header */}
        <div className="text-center pt-6 mb-6">
          <div className="flex justify-center mb-2">
            <Heart className="w-10 h-10 text-orange-500 fill-orange-300" />
          </div>
          <h1 className="text-3xl font-bold text-orange-900">
            Hi {profile.name}! 💕
          </h1>
          <p className="text-orange-600 text-lg mt-1">Your family loves you</p>
        </div>

        {/* Thinking of you */}
        {thinkingSenders.length > 0 && (
          <div className="bg-pink-50 border border-pink-200 rounded-2xl px-4 py-3 mb-5 text-center">
            <p className="text-pink-700 text-lg font-medium">
              💕 {thinkingSenders.join(' & ')} {thinkingSenders.length === 1 ? 'is' : 'are'} thinking of you today!
            </p>
          </div>
        )}

        {/* Next Dinner - Hero Card */}
        {nextDinner ? (
          <div className="bg-orange-600 text-white rounded-3xl p-6 mb-4 shadow-lg">
            <p className="text-orange-200 text-lg font-medium mb-2 tracking-wide uppercase">Your Next Visitor</p>
            <p className="text-5xl font-bold mb-3">{(nextDinner.host as any)?.name}</p>
            {daysUntil !== null && (
              <p className="text-orange-200 text-xl mb-3">
                {daysUntil === 0 ? '🎉 Coming today!' : daysUntil === 1 ? '🌟 Coming tomorrow!' : `Coming in ${daysUntil} days`}
              </p>
            )}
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
          <div className="bg-white rounded-3xl p-8 mb-5 text-center shadow-sm border border-amber-100">
            <p className="text-2xl text-orange-400">No dinners scheduled yet.</p>
            <p className="text-lg text-orange-300 mt-2">Check back soon! 💕</p>
          </div>
        )}

        {/* More upcoming */}
        {upcomingDinners.length > 0 && (
          <div className="mb-5">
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

        {/* Shopping list */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-100 mb-5">
          <div className="flex items-center gap-2 mb-3">
            <ShoppingCart className="w-6 h-6 text-orange-600" />
            <h2 className="text-xl font-bold text-orange-900">I Need a Few Things</h2>
          </div>
          <p className="text-base text-gray-500 mb-3">Add anything you&apos;d like someone to bring on their next visit</p>
          <ShoppingList
            items={(shoppingItems || []) as any}
            currentUserName={profile.name}
            isNana={true}
          />
        </div>

        {/* Memory book link */}
        <Link
          href="/nana/memories"
          className="flex items-center justify-center gap-3 w-full bg-white border-2 border-orange-200 text-orange-700 py-5 rounded-2xl font-semibold text-xl hover:bg-orange-50 transition-colors shadow-sm mb-4"
        >
          <BookHeart className="w-7 h-7" />
          View Our Memory Book
        </Link>

        <div className="text-center">
          <Link href="/profile" className="text-orange-500 text-base underline">My Profile &amp; Settings</Link>
        </div>
      </div>
    </div>
  )
}
