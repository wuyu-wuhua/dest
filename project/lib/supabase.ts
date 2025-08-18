import { createClient } from '@supabase/supabase-js'

// 获取Supabase环境变量
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('缺少Supabase环境变量配置')
}

// 创建Supabase客户端
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 数据库表名常量
export const TABLES = {
  USERS: 'users',
  CHAT_SESSIONS: 'chat_sessions',
  CHAT_RECORDS: 'chat_records',
  USER_PREFERENCES: 'user_preferences',
  FAVORITES: 'favorites',
} as const

// 数据类型定义
export interface User {
  id: string
  username: string
  email: string
  password_hash: string
  avatar_url?: string
  created_at: string
  updated_at: string
  last_login_at?: string
  is_active: boolean
}

export interface ChatSession {
  id: string
  user_id: string
  title: string
  created_at: string
  updated_at: string
  is_archived: boolean
}

export interface ChatRecord {
  id: string
  user_id: string
  session_id?: string
  input_text: string
  intensity: number
  sweet_responses: string[]
  argue_responses: string[]
  created_at: string
}

export interface UserPreferences {
  id: string
  user_id: string
  default_intensity: number
  preferred_response_style: 'sweet' | 'argue' | 'balanced'
  theme: 'light' | 'dark' | 'auto'
  language: string
  created_at: string
  updated_at: string
}

export interface Favorite {
  id: string
  user_id: string
  chat_record_id: string
  response_text: string
  response_type: 'sweet' | 'argue'
  created_at: string
}
