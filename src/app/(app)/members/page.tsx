import { createClient } from '@/lib/supabase/server'
import { Users } from 'lucide-react'

export default async function MembersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: members } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: true })

  const family = members?.filter(m => m.role === 'family') || []
  const nana = members?.find(m => m.role === 'nana')

  return (
    <div className="max-w-lg mx-auto p-4">
      <div className="pt-4 mb-6">
        <h1 className="text-2xl font-bold text-orange-900 flex items-center gap-2">
          <Users className="w-7 h-7" />
          Family Members
        </h1>
        <p className="text-orange-700 text-sm mt-1">{members?.length || 0} people in Nana&apos;s circle</p>
      </div>

      {nana && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Guest of Honor</p>
          <div className="bg-orange-600 text-white rounded-2xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-2xl">
              👵
            </div>
            <div>
              <p className="font-bold text-lg">{nana.name}</p>
              <p className="text-orange-200 text-sm">Nana</p>
            </div>
            {nana.id === user?.id && (
              <span className="ml-auto text-xs bg-orange-500 px-2 py-1 rounded-full">You</span>
            )}
          </div>
        </div>
      )}

      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
          Family ({family.length})
        </p>
        <div className="space-y-2">
          {family.map((member) => {
            const initials = member.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
            const isMe = member.id === user?.id
            return (
              <div
                key={member.id}
                className={`bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm border ${
                  isMe ? 'border-orange-300' : 'border-amber-100'
                }`}
              >
                <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center font-bold text-orange-700 text-lg">
                  {initials}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-orange-900">{member.name}</p>
                  <p className="text-sm text-gray-400">
                    Joined {new Date(member.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </p>
                </div>
                {isMe && (
                  <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full font-medium">You</span>
                )}
              </div>
            )
          })}
          {family.length === 0 && (
            <p className="text-center text-gray-400 py-8">No family members yet</p>
          )}
        </div>
      </div>
    </div>
  )
}
