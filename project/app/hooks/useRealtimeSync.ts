'use client'

import React, { useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

export interface ChatRecord {
  id: string
  user_id: string
  session_id?: string
  input_text: string
  intensity: number
  sweet_responses: string[]
  argue_responses: string[]
  image_url?: string
  created_at: string
}

interface UseRealtimeSyncProps {
  userId: string
  onInsert?: (record: ChatRecord) => void
  onUpdate?: (record: ChatRecord) => void
  onDelete?: (recordId: string) => void
}

export function useRealtimeSync({ 
  userId, 
  onInsert, 
  onUpdate, 
  onDelete 
}: UseRealtimeSyncProps) {
  
  const handleRealtimeChange = useCallback((
    payload: RealtimePostgresChangesPayload<ChatRecord>
  ) => {
    console.log('Realtime change detected:', payload)
    
    switch (payload.eventType) {
      case 'INSERT':
        if (payload.new && payload.new.user_id === userId) {
          onInsert?.(payload.new)
        }
        break
        
      case 'UPDATE':
        if (payload.new && payload.new.user_id === userId) {
          onUpdate?.(payload.new)
        }
        break
        
      case 'DELETE':
        if (payload.old && payload.old.user_id === userId) {
          onDelete?.(payload.old.id)
        }
        break
    }
  }, [userId, onInsert, onUpdate, onDelete])

  useEffect(() => {
    if (!userId) return

    // 订阅chat_records表的实时变化
    const chatRecordsSubscription = supabase
      .channel('chat_records_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_records',
          filter: `user_id=eq.${userId}`
        },
        handleRealtimeChange
      )
      .subscribe()

    // 清理函数
    return () => {
      chatRecordsSubscription.unsubscribe()
    }
  }, [userId, handleRealtimeChange])
}

// 用户偏好设置实时同步hook
interface UsePreferencesRealtimeProps {
  userId: string
  onUpdate?: (preferences: any) => void
}

export function usePreferencesRealtime({ userId, onUpdate }: UsePreferencesRealtimeProps) {
  useEffect(() => {
    if (!userId) return

    const preferencesSubscription = supabase
      .channel('user_preferences_changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'user_preferences',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          console.log('Preferences updated:', payload)
          if (payload.new) {
            onUpdate?.(payload.new)
          }
        }
      )
      .subscribe()

    return () => {
      preferencesSubscription.unsubscribe()
    }
  }, [userId, onUpdate])
}

// 收藏夹实时同步hook
interface UseFavoritesRealtimeProps {
  userId: string
  onInsert?: (favorite: any) => void
  onDelete?: (favoriteId: string) => void
}

export function useFavoritesRealtime({ userId, onInsert, onDelete }: UseFavoritesRealtimeProps) {
  useEffect(() => {
    if (!userId) return

    const favoritesSubscription = supabase
      .channel('favorites_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'favorites',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          console.log('Favorites changed:', payload)
          
          switch (payload.eventType) {
            case 'INSERT':
              if (payload.new) {
                onInsert?.(payload.new)
              }
              break
            case 'DELETE':
              if (payload.old) {
                onDelete?.(payload.old.id)
              }
              break
          }
        }
      )
      .subscribe()

    return () => {
      favoritesSubscription.unsubscribe()
    }
  }, [userId, onInsert, onDelete])
}

// 通用实时状态指示器hook
export function useRealtimeStatus() {
  const [status, setStatus] = React.useState<'CONNECTING' | 'OPEN' | 'CLOSED'>('CONNECTING')

  useEffect(() => {
    const channel = supabase.channel('status_check')
    
    channel
      .on('system', {}, (payload) => {
        console.log('Realtime status:', payload)
        setStatus(payload.status)
      })
      .subscribe((status) => {
        console.log('Subscription status:', status)
        setStatus(status as any)
      })

    return () => {
      channel.unsubscribe()
    }
  }, [])

  return status
}


