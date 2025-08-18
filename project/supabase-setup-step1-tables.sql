-- =============================================
-- 步骤1: 创建数据库表
-- AI恋爱助手 - Supabase数据库表创建
-- =============================================

-- 1. 启用必要的扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. 删除可能存在的表（按依赖关系倒序删除）
DROP TABLE IF EXISTS public.favorites CASCADE;
DROP TABLE IF EXISTS public.user_preferences CASCADE;
DROP TABLE IF EXISTS public.chat_records CASCADE;
DROP TABLE IF EXISTS public.chat_sessions CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;

-- 3. 创建用户表 (users)
CREATE TABLE public.users (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    avatar_url TEXT DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- 添加约束
    CONSTRAINT users_username_length CHECK (LENGTH(username) >= 2),
    CONSTRAINT users_email_format CHECK (email ~* '^[A-Za-z0-9._%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,4}$')
);

-- 4. 创建聊天会话表 (chat_sessions)
CREATE TABLE public.chat_sessions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title VARCHAR(100) DEFAULT '新的对话',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_archived BOOLEAN DEFAULT FALSE
);

-- 5. 创建聊天记录表 (chat_records)
CREATE TABLE public.chat_records (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    session_id UUID REFERENCES public.chat_sessions(id) ON DELETE SET NULL,
    input_text TEXT NOT NULL,
    intensity INTEGER NOT NULL DEFAULT 5,
    sweet_responses JSONB DEFAULT '[]',
    argue_responses JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- 添加约束
    CONSTRAINT chat_records_intensity_range CHECK (intensity >= 1 AND intensity <= 10),
    CONSTRAINT chat_records_input_length CHECK (LENGTH(input_text) >= 1 AND LENGTH(input_text) <= 1000)
);

-- 6. 创建用户偏好设置表 (user_preferences)
CREATE TABLE public.user_preferences (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE UNIQUE,
    default_intensity INTEGER DEFAULT 5,
    preferred_response_style VARCHAR(20) DEFAULT 'balanced',
    theme VARCHAR(20) DEFAULT 'dark',
    language VARCHAR(10) DEFAULT 'zh-CN',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- 添加约束
    CONSTRAINT user_preferences_intensity_range CHECK (default_intensity >= 1 AND default_intensity <= 10),
    CONSTRAINT user_preferences_style_check CHECK (preferred_response_style IN ('sweet', 'argue', 'balanced')),
    CONSTRAINT user_preferences_theme_check CHECK (theme IN ('light', 'dark', 'auto'))
);

-- 7. 创建收藏夹表 (favorites)
CREATE TABLE public.favorites (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    chat_record_id UUID NOT NULL REFERENCES public.chat_records(id) ON DELETE CASCADE,
    response_text TEXT NOT NULL,
    response_type VARCHAR(10) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- 添加约束
    CONSTRAINT favorites_response_type_check CHECK (response_type IN ('sweet', 'argue')),
    -- 防止重复收藏
    UNIQUE(user_id, chat_record_id, response_text)
);

-- 8. 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON public.users(created_at);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_id ON public.chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_created_at ON public.chat_sessions(created_at);

CREATE INDEX IF NOT EXISTS idx_chat_records_user_id ON public.chat_records(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_records_session_id ON public.chat_records(session_id);
CREATE INDEX IF NOT EXISTS idx_chat_records_created_at ON public.chat_records(created_at);

CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON public.favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_created_at ON public.favorites(created_at);
