import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { CalendarDays } from 'lucide-react'
import DinnerList from '@/components/DinnerList'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  const { data: dinners } = await supabase
    .from('dinner_events')
    .select('*, host:profiles(*)')
    .gte('date', new Date().toISOString().split('T')[0])
    .order('date', { ascending: true })

  return (
    <div className="max-w-lg mx-auto p-4">
      <div className="flex items-center justify-between mb-6 pt-4">
        <div>
          <h1 className="text-2xl font-bold text-orange-900 flex items-center gap-2">
            <CalendarDays className="w-7 h-7" />
            Dinner Calendar
          </h1>
          <p className="text-orange-700 text-sm mt-1">Hi {profile?.name}! 👋</p>
        </div>
      </div>
      <DinnerList dinners={dinners || []} currentUserId={user.id} />
    </div>
  )
}
