'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { MemoryEntry } from '@/lib/types'
import Image from 'next/image'
import { Plus, BookOpen, X, Camera } from 'lucide-react'

function formatTimeAgo(dateStr: string) {
  const date = new Date(dateStr)
  const now = new Date()
  const days = Math.floor((now.getTime() - date.getTime()) / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function MemoryFeed({ memories, currentUserId }: { memories: MemoryEntry[], currentUserId: string }) {
  const router = useRouter()
  const supabase = createClient()
  const [showModal, setShowModal] = useState(false)
  const [caption, setCaption] = useState('')
  const [rating, setRating] = useState<number | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      setPhotoFile(file)
      setPhotoPreview(URL.createObjectURL(file))
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    let photo_url: string | null = null
    if (photoFile) {
      const ext = photoFile.name.split('.').pop()
      const path = `${currentUserId}/${Date.now()}.${ext}`
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('memories')
        .upload(path, photoFile)
      if (!uploadError && uploadData) {
        const { data: urlData } = supabase.storage.from('memories').getPublicUrl(path)
        photo_url = urlData.publicUrl
      }
    }
    await supabase.from('memory_entries').insert({
      author_id: currentUserId,
      caption,
      photo_url,
      rating,
    })
    setLoading(false)
    setShowModal(false)
    setCaption('')
    setRating(null)
    setPhotoFile(null)
    setPhotoPreview(null)
    router.refresh()
  }

  return (
    <>
      <div className="space-y-4">
        {memories.length === 0 && (
          <div className="text-center py-16">
            <BookOpen className="w-16 h-16 mx-auto mb-3 text-orange-200" />
            <p className="text-orange-400 font-medium">No memories yet</p>
            <p className="text-orange-300 text-sm mt-1">Add the first one after dinner!</p>
          </div>
        )}
        {memories.map((memory) => (
          <div key={memory.id} className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden">
            {memory.photo_url && (
              <div className="relative aspect-video w-full">
                <Image src={memory.photo_url} alt="Memory photo" fill className="object-cover" />
              </div>
            )}
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-orange-900 text-sm">{(memory.author as any)?.name}</span>
                <span className="text-xs text-gray-400">{formatTimeAgo(memory.created_at)}</span>
              </div>
              {memory.rating && (
                <div className="flex gap-0.5 mb-1">
                  {[1,2,3,4,5].map(s => (
                    <span key={s} className={`text-base ${s <= memory.rating! ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>
                  ))}
                </div>
              )}
              <p className="text-gray-700 text-sm leading-relaxed">{memory.caption}</p>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => setShowModal(true)}
        className="fixed bottom-24 right-4 bg-orange-600 hover:bg-orange-700 text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-colors z-10"
      >
        <Plus className="w-7 h-7" />
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-orange-900">Add a Memory</h2>
              <button onClick={() => setShowModal(false)} className="p-2 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">How did Nana enjoy the meal?</label>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      className={`text-3xl transition-transform hover:scale-110 ${s <= (rating || 0) ? 'text-yellow-400' : 'text-gray-200'}`}
                    >★</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Caption</label>
                <textarea
                  value={caption}
                  onChange={e => setCaption(e.target.value)}
                  required
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
                  placeholder='e.g. "Nana loved the lasagna, we looked at old photo albums all evening"'
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Photo (optional)</label>
                {photoPreview ? (
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoPreview} alt="Preview" className="w-full rounded-xl aspect-video object-cover" />
                    <button
                      type="button"
                      onClick={() => { setPhotoFile(null); setPhotoPreview(null) }}
                      className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-orange-200 rounded-xl cursor-pointer hover:bg-orange-50 transition-colors">
                    <Camera className="w-8 h-8 text-orange-300 mb-2" />
                    <span className="text-sm text-orange-400">Tap to add a photo</span>
                    <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                  </label>
                )}
              </div>
              <button
                type="submit"
                disabled={loading || !caption}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-semibold transition-colors disabled:opacity-60"
              >
                {loading ? 'Saving memory...' : 'Save Memory'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
