'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { DinnerEvent } from '@/lib/types'
import { Plus, Clock, ChefHat, CheckCircle, Pencil, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react'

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

function MonthCalendar({ dinners, onSelectDate }: { dinners: DinnerEvent[], onSelectDate: (date: string) => void }) {
  const today = new Date()
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1))

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const dinnerDates = new Set(dinners.map(d => d.date))
  const todayStr = today.toISOString().split('T')[0]

  function prevMonth() { setViewDate(new Date(year, month - 1, 1)) }
  function nextMonth() { setViewDate(new Date(year, month + 1, 1)) }

  function toDateStr(day: number) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  }

  const monthName = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-amber-100 mb-4">
      <div className="flex items-center justify-between mb-3">
        <button onClick={prevMonth} className="p-1.5 hover:bg-amber-50 rounded-lg text-orange-600">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <p className="font-semibold text-orange-900">{monthName}</p>
        <button onClick={nextMonth} className="p-1.5 hover:bg-amber-50 rounded-lg text-orange-600">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
      <div className="grid grid-cols-7 mb-1">
        {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
          <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1">
        {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1
          const dateStr = toDateStr(day)
          const hasDinner = dinnerDates.has(dateStr)
          const isPast = dateStr < todayStr
          const isToday = dateStr === todayStr
          return (
            <button
              key={day}
              onClick={() => !isPast && onSelectDate(dateStr)}
              disabled={isPast}
              className={`relative flex flex-col items-center justify-center h-9 w-full rounded-lg text-sm font-medium transition-colors
                ${isPast ? 'text-gray-300 cursor-default' : ''}
                ${isToday && !hasDinner ? 'bg-amber-100 text-orange-700' : ''}
                ${hasDinner ? 'bg-orange-600 text-white' : ''}
                ${!isPast && !hasDinner && !isToday ? 'hover:bg-amber-50 text-gray-700' : ''}
              `}
            >
              {day}
            </button>
          )
        })}
      </div>
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-amber-50">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-orange-600" />
          <span className="text-xs text-gray-500">Dinner scheduled</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-amber-100" />
          <span className="text-xs text-gray-500">Today</span>
        </div>
      </div>
    </div>
  )
}

export default function DinnerList({ dinners, currentUserId, recentMeals, streak }: {
  dinners: DinnerEvent[]
  currentUserId: string
  recentMeals: string[]
  streak: number
}) {
  const router = useRouter()
  const supabase = createClient()
  const [showModal, setShowModal] = useState(false)
  const [editingDinner, setEditingDinner] = useState<DinnerEvent | null>(null)
  const [formDate, setFormDate] = useState('')
  const [formTime, setFormTime] = useState('18:00')
  const [formMeal, setFormMeal] = useState('')
  const [loading, setLoading] = useState(false)

  function openAdd(date = '') {
    setEditingDinner(null)
    setFormDate(date)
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
      {streak > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-2xl px-4 py-3 mb-4 flex items-center gap-3">
          <span className="text-2xl">🔥</span>
          <div>
            <p className="font-bold text-orange-900">{streak} week streak!</p>
            <p className="text-xs text-orange-600">Nana has had family over {streak} week{streak !== 1 ? 's' : ''} in a row</p>
          </div>
        </div>
      )}
      <MonthCalendar dinners={dinners} onSelectDate={(date) => openAdd(date)} />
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
        onClick={() => openAdd()}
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
                {recentMeals.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-400 mb-1.5">Recently brought:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {recentMeals.map((meal, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setFormMeal(meal)}
                          className="text-xs bg-amber-50 border border-amber-200 text-orange-700 px-2.5 py-1 rounded-full hover:bg-amber-100 transition-colors"
                        >
                          {meal}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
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
