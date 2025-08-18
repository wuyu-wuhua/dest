-- =============================================
-- 移除图片上传功能 - 数据库更新
-- 从 chat_records 表中移除 image_url 字段
-- =============================================

-- 1. 删除 image_url 字段的索引（如果存在）
DROP INDEX IF EXISTS idx_chat_records_image_url;

-- 2. 从 chat_records 表中移除 image_url 字段
ALTER TABLE public.chat_records 
DROP COLUMN IF EXISTS image_url;

-- 3. 验证字段是否已移除
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'chat_records' 
AND table_schema = 'public'
ORDER BY ordinal_position;
