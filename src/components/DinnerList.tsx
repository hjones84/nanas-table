'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { DinnerEvent } from '@/lib/types'
import { Plus, Clock, ChefHat, CheckCircle, Pencil, Trash2, X } from 'lucide-react'

function formatDate(dateStr: string) {
  const date = new Date(dateStr + 'T12:00:00')
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

function formatTime(timeStr: string) {
  const [h, m] = timeStr.split(':')
  const d = new Date()
  d.setHours(+h, +m)
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export default function DinnerList({ dinners, currentUserId }: { dinners: DinnerEvent[], currentUserId: string }) {
  const router = useRouter()
  const supabase = createClient()
  const [showModal, setShowModal] = useState(false)
  const [editingDinner, setEditingDinner] = useState<DinnerEvent | null>(null)
  const [formDate, setFormDate] = useState('')
  const [formTime, setFormTime] = useState('18:00')
  const [formMeal, setFormMeal] = useState('')
  const [loading, setLoading] = useState(false)

  function openAdd() {
    setEditingDinner(null)
    setFormDate('')
    setFormTime('18:00')
    setFormMeal('')
    setShowModal(true)
  }

  function openEdit(dinner: DinnerEvent) {
    setEditingDinner(dinner)
    setFormDate(dinner.date)
    setFormTime(dinner.time.slice(0, 5))
    setFormMeal(dinner.meal_description || '')
    setShowModal(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    if (editingDinner) {
      await supabase.from('dinner_events').update({
        date: formDate,
        time: formTime,
        meal_description: formMeal || null,
      }).eq('id', editingDinner.id)
    } else {
      await supabase.from('dinner_events').insert({
        date: formDate,
        time: formTime,
        meal_description: formMeal || null,
        host_id: currentUserId,
        confirmed: false,
      })
    }
    setLoading(false)
    setShowModal(false)
    router.refresh()
  }

  async function handleDelete(id: string) {
    if (!confirm('Remove this dinner?')) return
    await supabase.from('dinner_events').delete().eq('id', id)
    router.refresh()
  }

  async function handleConfirm(id: string) {
    await supabase.from('dinner_events').update({ confirmed: true }).eq('id', id)
    router.refresh()
  }

  return (
    <>
      <div className="space-y-3">
        {dinners.length === 0 && (
          <div className="text-center py-16 text-orange-300">
            <ChefHat className="w-16 h-16 mx-auto mb-3 opacity-50" />
            <p className="text-lg font-medium text-orange-400">No dinners scheduled yet</p>
            <p className="text-sm text-orange-300 mt-1">Tap + to schedule the first one!</p>
          </div>
        )}
        {dinners.map((dinner) => {
          const isHost = dinner.host_id === currentUserId
          return (
            <div key={dinner.id} className="bg-white rounded-2xl p-4 shadow-sm border border-amber-100">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="font-semibold text-orange-900">{formatDate(dinner.date)}</p>
                  <div className="flex items-center gap-1 text-gray-500 text-sm mt-1">
                    <Clock className="w-4 h-4" />
                    <span>{formatTime(dinner.time)}</span>
                    <span className="mx-1">·</span>
                    <span className="font-medium text-orange-700">{(dinner.host as any)?.name || 'Family'}</span>
                  </div>
                  {dinner.meal_description && (
                    <p className="text-gray-600 text-sm mt-2 flex items-start gap-1">
                      <ChefHat className="w-4 h-4 mt-0.5 text-orange-400 flex-shrink-0" />
                      {dinner.meal_description}
                    </p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    dinner.confirmed
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {dinner.confirmed ? '✓ Confirmed' : 'Pending'}
                  </span>
                  {isHost && (
                    <div className="flex gap-2">
                      {!dinner.confirmed && (
                        <button onClick={() => handleConfirm(dinner.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg">
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => openEdit(dinner)} className="p-1.5 text-orange-600 hover:bg-orange-50 rounded-lg">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(dinner.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <button
        onClick={openAdd}
        className="fixed bottom-24 right-4 bg-orange-600 hover:bg-orange-700 text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-colors z-10"
      >
        <Plus className="w-7 h-7" />
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-orange-900">
                {editingDinner ? 'Edit Dinner' : 'Schedule a Dinner'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-2 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={formDate}
                  onChange={e => setFormDate(e.target.value)}
                  required
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Arrival Time</label>
                <input
                  type="time"
                  value={formTime}
                  onChange={e => setFormTime(e.target.value)}
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">What are you bringing?</label>
                <textarea
                  value={formMeal}
                  onChange={e => setFormMeal(e.target.value)}
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
                  placeholder="e.g. Chicken parmigiana from Mario's — her favorite!"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-semibold transition-colors disabled:opacity-60"
              >
                {loading ? 'Saving...' : editingDinner ? 'Save Changes' : 'Schedule Dinner'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
