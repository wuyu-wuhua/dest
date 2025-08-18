import { NextRequest, NextResponse } from 'next/server'
import { AuthService } from '@/lib/database'

interface RegisterRequest {
  username: string
  email: string
  password: string
}

export async function POST(request: NextRequest) {
  try {
    const { username, email, password }: RegisterRequest = await request.json()

    // 验证输入
    if (!username?.trim() || !email?.trim() || !password) {
      return NextResponse.json(
        { error: '所有字段都是必填的' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: '密码至少需要6位' },
        { status: 400 }
      )
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      return NextResponse.json(
        { error: '邮箱格式不正确' },
        { status: 400 }
      )
    }

    // 使用Supabase进行用户注册
    const { user, error } = await AuthService.register(
      username.trim(),
      email.trim().toLowerCase(),
      password
    )

    if (error) {
      return NextResponse.json(
        { error },
        { status: 409 }
      )
    }

    return NextResponse.json({
      success: true,
      user,
      message: '注册成功'
    })

  } catch (error) {
    console.error('注册失败:', error)
    return NextResponse.json(
      { error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
