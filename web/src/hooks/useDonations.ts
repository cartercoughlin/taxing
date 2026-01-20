import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { DonationItem } from '../lib/supabase'

interface Item {
  id: string
  name: string
  category: string
  subcategory: string
  itemTypeId: string
  condition: 'excellent' | 'good' | 'fair' | 'poor'
  value: number
  quantity: number
  dateAdded: string
}

const STORAGE_KEY = 'tax-writeoff-donations'

export function useDonations(userId: string | undefined) {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)

  // Load items on mount
  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    const loadItems = async () => {
      if (supabase) {
        // Load from Supabase
        const { data, error } = await supabase
          .from('donations')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })

        if (!error && data) {
          setItems(data.map(mapFromDb))
        }
      } else {
        // Fallback to local storage
        const stored = localStorage.getItem(`${STORAGE_KEY}-${userId}`)
        if (stored) {
          setItems(JSON.parse(stored))
        }
      }
      setLoading(false)
    }

    loadItems()
  }, [userId])

  // Save to local storage as backup
  useEffect(() => {
    if (userId && items.length > 0) {
      localStorage.setItem(`${STORAGE_KEY}-${userId}`, JSON.stringify(items))
    }
  }, [items, userId])

  const addItem = useCallback(async (item: Omit<Item, 'id'>) => {
    const newItem: Item = {
      ...item,
      id: Date.now().toString(),
    }

    setItems(prev => [...prev, newItem])

    if (supabase && userId) {
      await supabase.from('donations').insert(mapToDb(newItem, userId))
    }

    return newItem
  }, [userId])

  const removeItem = useCallback(async (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id))

    if (supabase && userId) {
      await supabase.from('donations').delete().eq('id', id).eq('user_id', userId)
    }
  }, [userId])

  const updateItem = useCallback(async (id: string, updates: Partial<Item>) => {
    setItems(prev => prev.map(item =>
      item.id === id ? { ...item, ...updates } : item
    ))

    if (supabase && userId) {
      await supabase
        .from('donations')
        .update(mapToDb({ ...updates } as Item, userId))
        .eq('id', id)
        .eq('user_id', userId)
    }
  }, [userId])

  return {
    items,
    loading,
    addItem,
    removeItem,
    updateItem,
  }
}

function mapFromDb(db: DonationItem): Item {
  return {
    id: db.id,
    name: db.name,
    category: db.category,
    subcategory: db.subcategory,
    itemTypeId: db.item_type_id,
    condition: db.condition,
    value: db.value,
    quantity: db.quantity,
    dateAdded: db.date_added,
  }
}

function mapToDb(item: Item, userId: string): Partial<DonationItem> {
  return {
    id: item.id,
    user_id: userId,
    name: item.name,
    category: item.category,
    subcategory: item.subcategory,
    item_type_id: item.itemTypeId,
    condition: item.condition,
    value: item.value,
    quantity: item.quantity,
    date_added: item.dateAdded,
  }
}
