import { createClient } from '@/lib/supabase/server'
import { BookHeart } from 'lucide-react'
import MemoryFeed from '@/components/MemoryFeed'
import { redirect } from 'next/navigation'

export default async function MemoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: memories } = await supabase
    .from('memory_entries')
    .select('*, author:profiles(*), dinner_event:dinner_events(*)')
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-lg mx-auto p-4">
      <div className="pt-4 mb-6">
        <h1 className="text-2xl font-bold text-orange-900 flex items-center gap-2">
          <BookHeart className="w-7 h-7" />
          Memory Book
        </h1>
        <p className="text-orange-700 text-sm mt-1">Every dinner, remembered forever</p>
      </div>
      <MemoryFeed memories={memories || []} currentUserId={user.id} />
    </div>
  )
}
