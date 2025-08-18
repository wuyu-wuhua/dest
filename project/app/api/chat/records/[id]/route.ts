import { NextRequest, NextResponse } from 'next/server'
import { ChatService } from '@/lib/database'

// 更新聊天记录 (PUT)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const recordId = params.id
    const { userId, ...updates } = await request.json()

    if (!userId) {
      return NextResponse.json(
        { error: '缺少用户ID' },
        { status: 400 }
      )
    }

    const { data, error } = await ChatService.updateChatRecord(
      userId,
      recordId,
      updates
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
      message: '聊天记录更新成功'
    })

  } catch (error) {
    console.error('更新聊天记录失败:', error)
    return NextResponse.json(
      { error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}

// 删除聊天记录 (DELETE)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const recordId = params.id
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: '缺少用户ID' },
        { status: 400 }
      )
    }

    const { error } = await ChatService.deleteChatRecord(userId, recordId)

    if (error) {
      return NextResponse.json(
        { error },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: '聊天记录删除成功'
    })

  } catch (error) {
    console.error('删除聊天记录失败:', error)
    return NextResponse.json(
      { error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
