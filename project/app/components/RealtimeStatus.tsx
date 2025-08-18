'use client'

import React from 'react'
import { Wifi, WifiOff, Loader } from 'lucide-react'
import { useRealtimeStatus } from '../hooks/useRealtimeSync'

export default function RealtimeStatus() {
  const status = useRealtimeStatus()

  const getStatusIcon = () => {
    switch (status) {
      case 'OPEN':
        return <Wifi className="w-4 h-4 text-green-400" />
      case 'CLOSED':
        return <WifiOff className="w-4 h-4 text-red-400" />
      case 'CONNECTING':
      default:
        return <Loader className="w-4 h-4 text-yellow-400 animate-spin" />
    }
  }

  const getStatusText = () => {
    switch (status) {
      case 'OPEN':
        return '实时同步已连接'
      case 'CLOSED':
        return '实时同步已断开'
      case 'CONNECTING':
      default:
        return '正在连接...'
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'OPEN':
        return 'text-green-400'
      case 'CLOSED':
        return 'text-red-400'
      case 'CONNECTING':
      default:
        return 'text-yellow-400'
    }
  }

  return (
    <div className="flex items-center gap-2 px-3 py-1 bg-slate-800/50 rounded-full border border-slate-600/50">
      {getStatusIcon()}
      <span className={`text-xs ${getStatusColor()}`}>
        {getStatusText()}
      </span>
    </div>
  )
}
