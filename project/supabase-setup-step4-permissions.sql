-- =============================================
-- 步骤4: 设置权限
-- AI恋爱助手 - Supabase 权限设置
-- =============================================

-- 1. 授权给 authenticated 用户
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- 2. 授权给 anon 用户（仅限注册功能）
GRANT USAGE ON SCHEMA public TO anon;
GRANT INSERT ON public.users TO anon;
