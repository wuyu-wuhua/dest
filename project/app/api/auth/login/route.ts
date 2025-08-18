import { NextRequest, NextResponse } from 'next/server'
import { AuthService } from '@/lib/database'

interface LoginRequest {
  email: string
  password: string
}

export async function POST(request: NextRequest) {
  try {
    const { email, password }: LoginRequest = await request.json()

    // 验证输入
    if (!email?.trim() || !password) {
      return NextResponse.json(
        { error: '邮箱和密码都是必填的' },
        { status: 400 }
      )
    }

    // 使用Supabase进行用户登录
    const { user, error } = await AuthService.login(
      email.trim().toLowerCase(),
      password
    )

    if (error) {
      return NextResponse.json(
        { error },
        { status: 401 }
      )
    }

    return NextResponse.json({
      success: true,
      user,
      message: '登录成功'
    })

  } catch (error) {
    console.error('登录失败:', error)
    return NextResponse.json(
      { error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
