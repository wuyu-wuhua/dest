import { NextRequest, NextResponse } from 'next/server'
import { ChatService } from '@/lib/database'

// 批量删除聊天记录 (DELETE)
export async function DELETE(request: NextRequest) {
  try {
    const { userId, recordIds } = await request.json()

    if (!userId || !recordIds || !Array.isArray(recordIds) || recordIds.length === 0) {
      return NextResponse.json(
        { error: '缺少必要的参数' },
        { status: 400 }
      )
    }

    const { error } = await ChatService.deleteChatRecords(userId, recordIds)

    if (error) {
      return NextResponse.json(
        { error },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: `成功删除 ${recordIds.length} 条聊天记录`
    })

  } catch (error) {
    console.error('批量删除聊天记录失败:', error)
    return NextResponse.json(
      { error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
