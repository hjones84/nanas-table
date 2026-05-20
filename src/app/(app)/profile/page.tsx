import { createClient } from '@/lib/supabase/server'
import ProfileClient from '@/components/ProfileClient'
import { redirect } from 'next/navigation'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (!profile) redirect('/onboarding')
  return (
    <div className="max-w-lg mx-auto p-4">
      <div className="pt-4 mb-6">
        <h1 className="text-2xl font-bold text-orange-900">Your Profile</h1>
      </div>
      <ProfileClient profile={profile} />
    </div>
  )
}
