import { NextRequest, NextResponse } from 'next/server'
import { ChatService } from '@/lib/database'

// 获取聊天记录列表 (GET)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const page = parseInt(searchParams.get('page') || '0')
    const limit = parseInt(searchParams.get('limit') || '10')

    if (!userId) {
      return NextResponse.json(
        { error: '缺少用户ID' },
        { status: 400 }
      )
    }

    const { data, total, error } = await ChatService.getChatRecords(userId, page, limit)

    if (error) {
      return NextResponse.json(
        { error },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error) {
    console.error('获取聊天记录失败:', error)
    return NextResponse.json(
      { error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}

// 创建聊天记录 (POST)
export async function POST(request: NextRequest) {
  try {
    const {
      userId,
      inputText,
      intensity,
      sweetResponses,
      argueResponses
    } = await request.json()

    // 验证输入
    if (!userId || !inputText?.trim()) {
      return NextResponse.json(
        { error: '缺少必要的参数' },
        { status: 400 }
      )
    }

    if (intensity < 1 || intensity > 10) {
      return NextResponse.json(
        { error: '强度值必须在1-10之间' },
        { status: 400 }
      )
    }

    const { data, error } = await ChatService.createChatRecord(
      userId,
      inputText.trim(),
      intensity,
      sweetResponses || [],
      argueResponses || []
    )

    if (error) {
      return NextResponse.json(
        { error },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data,
      message: '聊天记录创建成功'
    })

  } catch (error) {
    console.error('创建聊天记录失败:', error)
    return NextResponse.json(
      { error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
