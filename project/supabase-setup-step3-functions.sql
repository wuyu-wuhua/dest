-- =============================================
-- 步骤3: 创建触发器和函数
-- AI恋爱助手 - Supabase 函数和触发器
-- =============================================

-- 1. 删除可能存在的触发器
DROP TRIGGER IF EXISTS update_users_updated_at ON public.users;
DROP TRIGGER IF EXISTS update_chat_sessions_updated_at ON public.chat_sessions;
DROP TRIGGER IF EXISTS update_user_preferences_updated_at ON public.user_preferences;
DROP TRIGGER IF EXISTS create_user_preferences_trigger ON public.users;

-- 2. 删除可能存在的函数
DROP FUNCTION IF EXISTS update_updated_at_column();
DROP FUNCTION IF EXISTS create_user_preferences();

-- 3. 创建自动更新 updated_at 字段的函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 4. 为需要的表添加更新时间触发器
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON public.users 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_chat_sessions_updated_at 
    BEFORE UPDATE ON public.chat_sessions 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at 
    BEFORE UPDATE ON public.user_preferences 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- 5. 创建为新用户自动创建默认偏好设置的函数
CREATE OR REPLACE FUNCTION create_user_preferences()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_preferences (user_id, default_intensity, preferred_response_style, theme, language)
    VALUES (NEW.id, 5, 'balanced', 'dark', 'zh-CN');
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 6. 用户注册时自动创建偏好设置的触发器
CREATE TRIGGER create_user_preferences_trigger
    AFTER INSERT ON public.users
    FOR EACH ROW EXECUTE PROCEDURE create_user_preferences();
