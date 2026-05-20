'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ShoppingItem } from '@/lib/types'
import { Plus, X, ShoppingCart } from 'lucide-react'

export default function ShoppingList({
  items,
  currentUserName,
  isNana = false,
}: {
  items: ShoppingItem[]
  currentUserName: string
  isNana?: boolean
}) {
  const supabase = createClient()
  const [localItems, setLocalItems] = useState<ShoppingItem[]>(items)
  const [newItem, setNewItem] = useState('')
  const [loading, setLoading] = useState(false)

  async function addItem() {
    if (!newItem.trim()) return
    setLoading(true)
    const { data } = await supabase
      .from('shopping_items')
      .insert({ item: newItem.trim() })
      .select()
      .single()
    if (data) setLocalItems(prev => [...prev, data])
    setNewItem('')
    setLoading(false)
  }

  async function toggleGrabbed(item: ShoppingItem) {
    const grabbed = !item.grabbed
    const grabbed_by_name = grabbed ? currentUserName : null
    await supabase
      .from('shopping_items')
      .update({ grabbed, grabbed_by_name })
      .eq('id', item.id)
    setLocalItems(prev =>
      prev.map(i => i.id === item.id ? { ...i, grabbed, grabbed_by_name } : i)
    )
  }

  async function deleteItem(id: string) {
    await supabase.from('shopping_items').delete().eq('id', id)
    setLocalItems(prev => prev.filter(i => i.id !== id))
  }

  const pending = localItems.filter(i => !i.grabbed)
  const grabbed = localItems.filter(i => i.grabbed)

  return (
    <div>
      {isNana && (
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={newItem}
            onChange={e => setNewItem(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addItem())}
            placeholder='e.g. "Orange juice"'
            className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
          <button
            onClick={addItem}
            disabled={loading || !newItem.trim()}
            className="bg-orange-600 text-white p-2 rounded-xl hover:bg-orange-700 transition-colors disabled:opacity-60"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      )}

      {localItems.length === 0 && (
        <div className="text-center py-6">
          <ShoppingCart className="w-10 h-10 mx-auto mb-2 text-orange-200" />
          <p className="text-sm text-gray-400 italic">
            {isNana ? 'Add anything you need before the next visit!' : 'Nana hasn\'t added anything yet'}
          </p>
        </div>
      )}

      <div className="space-y-2">
        {pending.map(item => (
          <div key={item.id} className="flex items-center gap-3 bg-amber-50 rounded-xl px-3 py-2.5">
            {!isNana && (
              <input
                type="checkbox"
                checked={false}
                onChange={() => toggleGrabbed(item)}
                className="w-5 h-5 rounded accent-orange-600 cursor-pointer"
              />
            )}
            <span className="flex-1 text-gray-800 text-sm">{item.item}</span>
            {isNana && (
              <button onClick={() => deleteItem(item.id)} className="text-gray-300 hover:text-red-400">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}

        {grabbed.length > 0 && (
          <>
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide pt-2">Taken care of</p>
            {grabbed.map(item => (
              <div key={item.id} className="flex items-center gap-3 rounded-xl px-3 py-2.5 opacity-60">
                {!isNana && (
                  <input
                    type="checkbox"
                    checked={true}
                    onChange={() => toggleGrabbed(item)}
                    className="w-5 h-5 rounded accent-orange-600 cursor-pointer"
                  />
                )}
                <span className="flex-1 text-gray-500 text-sm line-through">{item.item}</span>
                {item.grabbed_by_name && (
                  <span className="text-xs text-gray-400">by {item.grabbed_by_name}</span>
                )}
                {isNana && (
                  <span className="text-xs text-green-600 font-medium">✓ Got it!</span>
                )}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
