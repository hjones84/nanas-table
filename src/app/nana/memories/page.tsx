import { createClient } from '@/lib/supabase/server'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function NanaMemoriesPage() {
  const supabase = await createClient()
  const { data: memories } = await supabase
    .from('memory_entries')
    .select('*, author:profiles(*)')
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen bg-amber-50">
      <div className="max-w-lg mx-auto p-6">
        <div className="flex items-center gap-3 pt-4 mb-6">
          <Link href="/nana" className="p-2 text-orange-600 hover:bg-orange-100 rounded-xl">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <h1 className="text-2xl font-bold text-orange-900">Our Memory Book 💕</h1>
        </div>
        <div className="space-y-6">
          {memories?.map((memory) => (
            <div key={memory.id} className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden">
              {memory.photo_url && (
                <div className="relative aspect-video w-full">
                  <Image src={memory.photo_url} alt="Family memory" fill className="object-cover" />
                </div>
              )}
              <div className="p-5">
                <p className="font-bold text-orange-900 text-xl">{(memory.author as any)?.name}</p>
                <p className="text-gray-700 text-lg leading-relaxed mt-1">{memory.caption}</p>
              </div>
            </div>
          ))}
          {(!memories || memories.length === 0) && (
            <div className="text-center py-16">
              <p className="text-xl text-orange-400">No memories yet.</p>
              <p className="text-lg text-orange-300 mt-2">Family will add photos after dinner! 💕</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
