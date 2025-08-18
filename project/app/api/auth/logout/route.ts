import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    // 在基于JWT的系统中，这里可能会使服务器端的token失效
    // 在我们的简单实现中，客户端会删除本地存储的用户信息
    
    return NextResponse.json({
      success: true,
      message: '登出成功'
    })

  } catch (error) {
    console.error('登出失败:', error)
    return NextResponse.json(
      { error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
