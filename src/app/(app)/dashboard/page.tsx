import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { CalendarDays } from 'lucide-react'
import DinnerList from '@/components/DinnerList'
import ThinkingOfYouButton from '@/components/ThinkingOfYouButton'

function calculateStreak(dinners: { date: string }[]): number {
  if (!dinners.length) return 0

  function getWeekStart(dateStr: string): string {
    const d = new Date(dateStr + 'T12:00:00')
    d.setDate(d.getDate() - d.getDay())
    return d.toISOString().split('T')[0]
  }

  const weeks = new Set(dinners.map(d => getWeekStart(d.date)))
  let streak = 0
  const check = new Date()

  for (let i = 0; i < 104; i++) {
    const weekStart = getWeekStart(check.toISOString().split('T')[0])
    if (weeks.has(weekStart)) {
      streak++
      check.setDate(check.getDate() - 7)
    } else {
      break
    }
  }

  return streak
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (!profile) redirect('/onboarding')

  const [
    { data: upcomingDinners },
    { data: allPastDinners },
    { data: recentMealRows },
  ] = await Promise.all([
    supabase
      .from('dinner_events')
      .select('*, host:profiles(*)')
      .gte('date', new Date().toISOString().split('T')[0])
      .order('date', { ascending: true }),
    supabase
      .from('dinner_events')
      .select('date')
      .lte('date', new Date().toISOString().split('T')[0]),
    supabase
      .from('dinner_events')
      .select('meal_description')
      .not('meal_description', 'is', null)
      .order('date', { ascending: false })
      .limit(10),
  ])

  const streak = calculateStreak(allPastDinners || [])
  const recentMeals = (recentMealRows || [])
    .map(r => r.meal_description as string)
    .filter(Boolean)

  return (
    <div className="max-w-lg mx-auto p-4">
      <div className="flex items-center justify-between mb-4 pt-4">
        <div>
          <h1 className="text-2xl font-bold text-orange-900 flex items-center gap-2">
            <CalendarDays className="w-7 h-7" />
            Dinner Calendar
          </h1>
          <p className="text-orange-700 text-sm mt-1">Hi {profile?.name}! 👋</p>
        </div>
      </div>
      <div className="mb-4">
        <ThinkingOfYouButton senderName={profile.name} />
      </div>
      <DinnerList
        dinners={upcomingDinners || []}
        currentUserId={user.id}
        recentMeals={recentMeals}
        streak={streak}
      />
    </div>
  )
}
