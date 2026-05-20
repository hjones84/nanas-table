'use client'
import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Heart, Utensils, ShieldAlert, Plus, X, ShoppingCart } from 'lucide-react'
import ShoppingList from '@/components/ShoppingList'
import { ShoppingItem } from '@/lib/types'

const PREF_ID = '00000000-0000-0000-0000-000000000001'

export default function PreferencesPage() {
  const supabaseRef = useRef(createClient())
  const supabase = supabaseRef.current
  const [dietaryNotes, setDietaryNotes] = useState<string[]>([])
  const [favoriteMeals, setFavoriteMeals] = useState<string[]>([])
  const [newDietary, setNewDietary] = useState('')
  const [newMeal, setNewMeal] = useState('')
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([])
  const [userName, setUserName] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from('nana_preferences').select('*').eq('id', PREF_ID).single().then(({ data }) => {
      if (data) {
        setDietaryNotes(data.dietary_notes || [])
        setFavoriteMeals(data.favorite_meals || [])
      }
    })
    supabase.from('shopping_items').select('*').order('created_at', { ascending: true }).then(({ data }) => {
      if (data) setShoppingItems(data)
    })
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) supabase.from('profiles').select('name').eq('id', user.id).single().then(({ data }) => {
        if (data) setUserName(data.name)
      })
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function save(updates: { dietary_notes?: string[], favorite_meals?: string[] }) {
    setSaving(true)
    await supabase.from('nana_preferences').upsert({
      id: PREF_ID,
      dietary_notes: updates.dietary_notes ?? dietaryNotes,
      favorite_meals: updates.favorite_meals ?? favoriteMeals,
    })
    setSaving(false)
  }

  async function addDietary() {
    if (!newDietary.trim()) return
    const updated = [...dietaryNotes, newDietary.trim()]
    setDietaryNotes(updated)
    setNewDietary('')
    await save({ dietary_notes: updated })
  }

  async function removeDietary(item: string) {
    const updated = dietaryNotes.filter(d => d !== item)
    setDietaryNotes(updated)
    await save({ dietary_notes: updated })
  }

  async function addMeal() {
    if (!newMeal.trim()) return
    const updated = [...favoriteMeals, newMeal.trim()]
    setFavoriteMeals(updated)
    setNewMeal('')
    await save({ favorite_meals: updated })
  }

  async function removeMeal(item: string) {
    const updated = favoriteMeals.filter(m => m !== item)
    setFavoriteMeals(updated)
    await save({ favorite_meals: updated })
  }

  function TagInput({ value, onChange, onAdd, placeholder }: {
    value: string
    onChange: (v: string) => void
    onAdd: () => void
    placeholder: string
  }) {
    return (
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); onAdd() } }}
          placeholder={placeholder}
          className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
        <button onClick={onAdd} className="bg-orange-600 text-white p-2 rounded-xl hover:bg-orange-700 transition-colors">
          <Plus className="w-4 h-4" />
        </button>
      </div>
    )
  }

  function Chips({ items, onRemove }: { items: string[], onRemove: (item: string) => void }) {
    return (
      <div className="flex flex-wrap gap-2 mt-2">
        {items.map(item => (
          <span key={item} className="flex items-center gap-1 bg-amber-100 text-orange-900 px-3 py-1.5 rounded-full text-sm">
            {item}
            <button onClick={() => onRemove(item)} className="text-orange-400 hover:text-orange-700">
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        ))}
        {items.length === 0 && <p className="text-sm text-gray-400 italic">Nothing added yet</p>}
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto p-4">
      <div className="pt-4 mb-6">
        <h1 className="text-2xl font-bold text-orange-900 flex items-center gap-2">
          <Heart className="w-7 h-7 fill-orange-200" />
          Nana&apos;s Profile
        </h1>
        <p className="text-orange-700 text-sm mt-1">Everything to make dinner perfect for her</p>
        {saving && <p className="text-xs text-orange-400 mt-1">Saving...</p>}
      </div>

      <div className="space-y-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-100">
          <div className="flex items-center gap-2 mb-3">
            <ShieldAlert className="w-5 h-5 text-orange-600" />
            <h2 className="font-semibold text-orange-900">Dietary Notes</h2>
          </div>
          <TagInput value={newDietary} onChange={setNewDietary} onAdd={addDietary} placeholder='e.g. "No spicy food"' />
          <Chips items={dietaryNotes} onRemove={removeDietary} />
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-100">
          <div className="flex items-center gap-2 mb-3">
            <Utensils className="w-5 h-5 text-orange-600" />
            <h2 className="font-semibold text-orange-900">Favorite Meals</h2>
          </div>
          <TagInput value={newMeal} onChange={setNewMeal} onAdd={addMeal} placeholder='e.g. "Chicken parmigiana"' />
          <Chips items={favoriteMeals} onRemove={removeMeal} />
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-100">
          <div className="flex items-center gap-2 mb-3">
            <ShoppingCart className="w-5 h-5 text-orange-600" />
            <h2 className="font-semibold text-orange-900">Nana&apos;s Shopping List</h2>
          </div>
          <p className="text-xs text-gray-400 mb-3">Items Nana has requested — check them off when you grab them</p>
          <ShoppingList items={shoppingItems} currentUserName={userName} isNana={false} />
        </div>
      </div>
    </div>
  )
}
