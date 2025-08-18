-- =============================================
-- 启用Supabase Realtime功能
-- 为需要实时同步的表启用realtime
-- =============================================

-- 1. 启用chat_records表的realtime功能
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_records;

-- 2. 启用user_preferences表的realtime功能
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_preferences;

-- 3. 启用favorites表的realtime功能
ALTER PUBLICATION supabase_realtime ADD TABLE public.favorites;

-- 4. 启用chat_sessions表的realtime功能
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_sessions;

-- 5. 验证realtime配置
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables pt
JOIN pg_publication_tables ppt ON pt.tablename = ppt.tablename
WHERE ppt.pubname = 'supabase_realtime'
AND pt.schemaname = 'public';

-- 6. 确保RLS策略正确应用于realtime
-- realtime会遵循现有的RLS策略，确保用户只能接收自己的数据更新
