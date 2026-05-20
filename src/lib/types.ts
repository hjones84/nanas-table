export type UserRole = 'family' | 'nana'

export interface Profile {
  id: string
  name: string
  avatar_url: string | null
  role: UserRole
  created_at: string
}

export interface DinnerEvent {
  id: string
  date: string
  time: string
  host_id: string
  meal_description: string | null
  confirmed: boolean
  created_at: string
  host?: Profile
}

export interface NanaPreferences {
  id: string
  dietary_notes: string[]
  favorite_meals: string[]
  thinking_of_you: { date: string; senders: string[] }
  updated_at: string
}

export interface MemoryEntry {
  id: string
  dinner_event_id: string | null
  author_id: string
  photo_url: string | null
  caption: string
  rating: number | null
  created_at: string
  author?: Profile
  dinner_event?: DinnerEvent
}

export interface ShoppingItem {
  id: string
  item: string
  grabbed: boolean
  grabbed_by_name: string | null
  created_at: string
}

export interface PushSubscriptionRecord {
  id: string
  user_id: string
  subscription: PushSubscriptionJSON
  created_at: string
}
