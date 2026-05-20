'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Heart } from 'lucide-react'

const PREF_ID = '00000000-0000-0000-0000-000000000001'

export default function ThinkingOfYouButton({ senderName }: { senderName: string }) {
  const supabase = createClient()
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSend() {
    setLoading(true)
    const today = new Date().toISOString().split('T')[0]

    const { data } = await supabase
      .from('nana_preferences')
      .select('thinking_of_you')
      .eq('id', PREF_ID)
      .single()

    const current = data?.thinking_of_you
    const isToday = current?.date === today
    const senders: string[] = isToday ? current.senders : []

    if (!senders.includes(senderName)) {
      senders.push(senderName)
    }

    await supabase.from('nana_preferences').upsert({
      id: PREF_ID,
      thinking_of_you: { date: today, senders },
    })

    setLoading(false)
    setSent(true)
  }

  if (sent) {
    return (
      <div className="flex items-center justify-center gap-2 w-full bg-pink-50 border border-pink-200 text-pink-600 py-3 rounded-2xl text-sm font-medium">
        <Heart className="w-4 h-4 fill-pink-400" />
        Nana knows you&apos;re thinking of her 💕
      </div>
    )
  }

  return (
    <button
      onClick={handleSend}
      disabled={loading}
      className="flex items-center justify-center gap-2 w-full bg-pink-50 border border-pink-200 text-pink-600 py-3 rounded-2xl text-sm font-medium hover:bg-pink-100 transition-colors disabled:opacity-60"
    >
      <Heart className="w-4 h-4" />
      {loading ? 'Sending...' : 'Send Nana some love 💕'}
    </button>
  )
}
