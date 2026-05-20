'use client'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Profile } from '@/lib/types'
import { LogOut, Bell, BellOff, User } from 'lucide-react'
import { useState } from 'react'

export default function ProfileClient({ profile }: { profile: Profile }) {
  const router = useRouter()
  const [notifStatus, setNotifStatus] = useState<'idle' | 'subscribed' | 'denied'>('idle')

  async function signOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  async function enableNotifications() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      alert('Push notifications are not supported in this browser.')
      return
    }
    const permission = await Notification.requestPermission()
    if (permission !== 'granted') { setNotifStatus('denied'); return }
    const reg = await navigator.serviceWorker.ready
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    })
    await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription: sub.toJSON() }),
    })
    setNotifStatus('subscribed')
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-amber-100">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-orange-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-orange-900">{profile.name}</h2>
            <span className="text-sm text-orange-600 capitalize bg-orange-100 px-2 py-0.5 rounded-full">
              {profile.role === 'nana' ? '👵 Nana' : '👨‍👩‍👧 Family'}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-100">
        <h3 className="font-semibold text-orange-900 mb-3">Notifications</h3>
        {notifStatus === 'subscribed' ? (
          <div className="flex items-center gap-2 text-green-700">
            <Bell className="w-5 h-5" />
            <span className="text-sm">Notifications enabled! You&apos;ll get reminders before dinner.</span>
          </div>
        ) : notifStatus === 'denied' ? (
          <div className="flex items-center gap-2 text-red-600">
            <BellOff className="w-5 h-5" />
            <span className="text-sm">Notifications blocked. Enable them in your browser settings.</span>
          </div>
        ) : (
          <button
            onClick={enableNotifications}
            className="flex items-center gap-2 bg-orange-50 border border-orange-200 text-orange-700 px-4 py-3 rounded-xl w-full hover:bg-orange-100 transition-colors"
          >
            <Bell className="w-5 h-5" />
            <div className="text-left">
              <p className="font-medium text-sm">Enable Dinner Reminders</p>
              <p className="text-xs text-orange-500">Get a reminder 24 hours before your dinner with Nana</p>
            </div>
          </button>
        )}
      </div>

      <button
        onClick={signOut}
        className="flex items-center justify-center gap-2 w-full bg-white border border-red-200 text-red-600 py-3 rounded-2xl font-medium hover:bg-red-50 transition-colors shadow-sm"
      >
        <LogOut className="w-5 h-5" />
        Sign Out
      </button>
    </div>
  )
}
