import { supabase, TABLES, ChatRecord, ChatSession, UserPreferences, Favorite } from './supabase'

// 认证服务
export class AuthService {
  // 用户注册
  static async register(username: string, email: string, password: string) {
    try {
      // 检查用户是否已存在
      const { data: existingUser } = await supabase
        .from(TABLES.USERS)
        .select('id')
        .or(`email.eq.${email},username.eq.${username}`)
        .single()

      if (existingUser) {
        throw new Error('用户名或邮箱已存在')
      }

      // 加密密码
      const bcrypt = await import('bcryptjs')
      const passwordHash = await bcrypt.default.hash(password, 10)

      // 创建用户
      const { data: user, error } = await supabase
        .from(TABLES.USERS)
        .insert({
          username,
          email,
          password_hash: passwordHash,
        })
        .select('id, username, email')
        .single()

      if (error) throw error

      return { user, error: null }
    } catch (error: any) {
      return { user: null, error: error.message }
    }
  }

  // 用户登录
  static async login(email: string, password: string) {
    try {
      // 查找用户
      const { data: user, error } = await supabase
        .from(TABLES.USERS)
        .select('id, username, email, password_hash')
        .eq('email', email)
        .eq('is_active', true)
        .single()

      if (error || !user) {
        throw new Error('邮箱或密码错误')
      }

      // 验证密码
      const bcrypt = await import('bcryptjs')
      const isValidPassword = await bcrypt.default.compare(password, user.password_hash)
      if (!isValidPassword) {
        throw new Error('邮箱或密码错误')
      }

      // 更新最后登录时间
      await supabase
        .from(TABLES.USERS)
        .update({ last_login_at: new Date().toISOString() })
        .eq('id', user.id)

      return {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
        },
        error: null,
      }
    } catch (error: any) {
      return { user: null, error: error.message }
    }
  }
}

// 聊天记录服务
export class ChatService {
  // 获取用户的聊天记录（分页）
  static async getChatRecords(userId: string, page = 0, limit = 10) {
    try {
      const { data, error, count } = await supabase
        .from(TABLES.CHAT_RECORDS)
        .select('*', { count: 'exact' })
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(page * limit, (page + 1) * limit - 1)

      if (error) throw error

      return { data: data || [], total: count || 0, error: null }
    } catch (error: any) {
      return { data: [], total: 0, error: error.message }
    }
  }

  // 创建聊天记录
  static async createChatRecord(
    userId: string,
    inputText: string,
    intensity: number,
    sweetResponses: string[],
    argueResponses: string[]
  ) {
    try {
      const { data, error } = await supabase
        .from(TABLES.CHAT_RECORDS)
        .insert({
          user_id: userId,
          input_text: inputText,
          intensity,
          sweet_responses: sweetResponses,
          argue_responses: argueResponses,
        })
        .select()
        .single()

      if (error) throw error

      return { data, error: null }
    } catch (error: any) {
      return { data: null, error: error.message }
    }
  }

  // 更新聊天记录
  static async updateChatRecord(
    userId: string,
    recordId: string,
    updates: Partial<ChatRecord>
  ) {
    try {
      const { data, error } = await supabase
        .from(TABLES.CHAT_RECORDS)
        .update(updates)
        .eq('id', recordId)
        .eq('user_id', userId) // 确保只能更新自己的数据
        .select()
        .single()

      if (error) throw error

      return { data, error: null }
    } catch (error: any) {
      return { data: null, error: error.message }
    }
  }

  // 删除聊天记录
  static async deleteChatRecord(userId: string, recordId: string) {
    try {
      const { error } = await supabase
        .from(TABLES.CHAT_RECORDS)
        .delete()
        .eq('id', recordId)
        .eq('user_id', userId) // 确保只能删除自己的数据

      if (error) throw error

      return { error: null }
    } catch (error: any) {
      return { error: error.message }
    }
  }

  // 批量删除聊天记录
  static async deleteChatRecords(userId: string, recordIds: string[]) {
    try {
      const { error } = await supabase
        .from(TABLES.CHAT_RECORDS)
        .delete()
        .in('id', recordIds)
        .eq('user_id', userId) // 确保只能删除自己的数据

      if (error) throw error

      return { error: null }
    } catch (error: any) {
      return { error: error.message }
    }
  }
}

// 用户偏好设置服务
export class PreferencesService {
  // 获取用户偏好设置
  static async getUserPreferences(userId: string) {
    try {
      const { data, error } = await supabase
        .from(TABLES.USER_PREFERENCES)
        .select('*')
        .eq('user_id', userId)
        .single()

      if (error && error.code !== 'PGRST116') throw error // PGRST116 表示未找到记录

      return { data, error: null }
    } catch (error: any) {
      return { data: null, error: error.message }
    }
  }

  // 更新用户偏好设置
  static async updateUserPreferences(
    userId: string,
    preferences: Partial<UserPreferences>
  ) {
    try {
      const { data, error } = await supabase
        .from(TABLES.USER_PREFERENCES)
        .upsert({
          user_id: userId,
          ...preferences,
        })
        .eq('user_id', userId)
        .select()
        .single()

      if (error) throw error

      return { data, error: null }
    } catch (error: any) {
      return { data: null, error: error.message }
    }
  }
}

// 收藏服务
export class FavoriteService {
  // 获取用户收藏
  static async getFavorites(userId: string, page = 0, limit = 10) {
    try {
      const { data, error, count } = await supabase
        .from(TABLES.FAVORITES)
        .select('*, chat_records(*)', { count: 'exact' })
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(page * limit, (page + 1) * limit - 1)

      if (error) throw error

      return { data: data || [], total: count || 0, error: null }
    } catch (error: any) {
      return { data: [], total: 0, error: error.message }
    }
  }

  // 添加收藏
  static async addFavorite(
    userId: string,
    chatRecordId: string,
    responseText: string,
    responseType: 'sweet' | 'argue'
  ) {
    try {
      const { data, error } = await supabase
        .from(TABLES.FAVORITES)
        .insert({
          user_id: userId,
          chat_record_id: chatRecordId,
          response_text: responseText,
          response_type: responseType,
        })
        .select()
        .single()

      if (error) throw error

      return { data, error: null }
    } catch (error: any) {
      return { data: null, error: error.message }
    }
  }

  // 删除收藏
  static async removeFavorite(userId: string, favoriteId: string) {
    try {
      const { error } = await supabase
        .from(TABLES.FAVORITES)
        .delete()
        .eq('id', favoriteId)
        .eq('user_id', userId) // 确保只能删除自己的收藏

      if (error) throw error

      return { error: null }
    } catch (error: any) {
      return { error: error.message }
    }
  }
}
