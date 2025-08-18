'use client'

import React, { useState, useEffect } from 'react'
import { CheckCircle, AlertCircle, Trash2 } from 'lucide-react'

interface NotificationProps {
  type: 'insert' | 'update' | 'delete'
  message: string
  show: boolean
  onClose: () => void
}

export default function RealtimeNotification({ type, message, show, onClose }: NotificationProps) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose()
      }, 3000) // 3秒后自动关闭

      return () => clearTimeout(timer)
    }
  }, [show, onClose])

  if (!show) return null

  const getIcon = () => {
    switch (type) {
      case 'insert':
        return <CheckCircle className="w-5 h-5 text-green-400" />
      case 'update':
        return <AlertCircle className="w-5 h-5 text-blue-400" />
      case 'delete':
        return <Trash2 className="w-5 h-5 text-red-400" />
    }
  }

  const getBorderColor = () => {
    switch (type) {
      case 'insert':
        return 'border-green-400/50'
      case 'update':
        return 'border-blue-400/50'
      case 'delete':
        return 'border-red-400/50'
    }
  }

  return (
    <div className={`fixed top-20 right-4 z-50 transform transition-all duration-300 ${
      show ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
    }`}>
      <div className={`
        bg-slate-800/90 backdrop-blur-sm border ${getBorderColor()} rounded-lg p-4 shadow-lg max-w-sm
      `}>
        <div className="flex items-center gap-3">
          {getIcon()}
          <div className="flex-1">
            <p className="text-sm text-slate-200 font-medium">实时同步</p>
            <p className="text-xs text-slate-400">{message}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

// Hook for managing notifications
export function useRealtimeNotifications() {
  const [notification, setNotification] = useState<{
    type: 'insert' | 'update' | 'delete'
    message: string
    show: boolean
  }>({
    type: 'insert',
    message: '',
    show: false
  })

  const showNotification = (type: 'insert' | 'update' | 'delete', message: string) => {
    setNotification({
      type,
      message,
      show: true
    })
  }

  const hideNotification = () => {
    setNotification(prev => ({ ...prev, show: false }))
  }

  return {
    notification,
    showNotification,
    hideNotification
  }
}
