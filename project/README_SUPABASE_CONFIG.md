# Supabase 集成配置指南

## 🚀 快速开始

### 1. 创建环境变量文件

在项目根目录创建 `.env.local` 文件：

```bash
# Supabase配置
NEXT_PUBLIC_SUPABASE_URL=你的_supabase_项目_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的_supabase_匿名_密钥

# AI配置（可选）
DEEPSEEK_API_KEY=你的_deepseek_api_密钥
DEEPSEEK_API_URL=https://api.deepseek.com/v1/chat/completions
DEEPSEEK_MODEL=deepseek-chat
```

### 2. 在Supabase中创建数据库

按顺序执行以下SQL文件：

1. `supabase-setup-step1-tables.sql` - 创建数据表
2. `supabase-setup-step2-rls.sql` - 设置安全策略
3. `supabase-setup-step3-functions.sql` - 创建函数和触发器
4. `supabase-setup-step4-permissions.sql` - 设置权限

### 3. 获取Supabase凭据

在Supabase项目设置中找到：
- Project URL: `https://xxx.supabase.co`
- Anon key: `eyJhbGciOi...`

## 📊 功能说明

### ✅ 已实现的功能

#### 🔐 用户认证
- ✅ 用户注册（加密密码存储）
- ✅ 用户登录（密码验证）
- ✅ 自动创建用户偏好设置

#### 💬 聊天记录管理
- ✅ **查询功能**: 登录用户可查看自己的聊天历史
- ✅ **新增功能**: 生成AI回复后自动保存到数据库
- ✅ **删除功能**: 
  - 单条记录删除（悬停显示删除按钮）
  - 批量清空所有记录
- ✅ **修改功能**: 支持更新聊天记录内容
- ✅ **权限控制**: 用户只能操作自己的数据

#### 🔒 安全保护
- ✅ **行级安全性(RLS)**: 确保用户数据隔离
- ✅ **权限验证**: 所有操作都验证用户身份
- ✅ **数据加密**: 密码使用bcrypt加密

### 🎯 用户体验

#### 登录态数据加载
```typescript
// 用户登录后自动加载聊天历史
useEffect(() => {
  if (isAuthenticated && user?.id) {
    loadChatHistory();
  }
}, [isAuthenticated, user?.id]);
```

#### 实时数据同步
- 新增记录 → 立即同步到数据库
- 删除记录 → 数据库和UI同步更新
- 清空历史 → 批量删除数据库记录

#### 降级机制
- 数据库连接失败时自动降级到本地存储
- 确保用户体验不中断

## 🛠 API接口

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/logout` - 用户登出

### 聊天记录接口
- `GET /api/chat/records` - 获取聊天记录列表
- `POST /api/chat/records` - 创建新聊天记录
- `PUT /api/chat/records/[id]` - 更新聊天记录
- `DELETE /api/chat/records/[id]` - 删除单条记录
- `DELETE /api/chat/records/batch` - 批量删除记录

## 📱 使用流程

```
用户注册/登录 
     ↓
自动加载聊天历史 
     ↓
生成AI回复 → 保存到数据库
     ↓
管理聊天记录:
  - 查看历史记录
  - 删除单条记录  
  - 清空所有记录
  - 数据实时同步
```

## 🔧 故障排除

### 常见问题

1. **环境变量未配置**
   - 确保 `.env.local` 文件存在且配置正确
   - 重启开发服务器

2. **数据库连接失败**
   - 检查Supabase URL和密钥是否正确
   - 确认网络连接正常

3. **RLS策略错误**
   - 按顺序执行SQL文件
   - 检查用户是否正确认证

### 调试方法

```bash
# 查看环境变量
console.log(process.env.NEXT_PUBLIC_SUPABASE_URL)

# 检查数据库连接
import { supabase } from './lib/supabase'
const { data, error } = await supabase.from('users').select('count')
```

## 🎉 完成！

现在您的AI恋爱助手已经完全集成了Supabase数据库，支持：
- 安全的用户认证
- 持久化的聊天记录存储
- 完整的CRUD操作
- 严格的数据权限控制
