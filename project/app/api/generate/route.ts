import { NextRequest, NextResponse } from 'next/server'

interface GenerateRequest {
  inputText: string
  intensity: number
  responseType: 'sweet' | 'argue'
}

interface GenerateResponse {
  sweet: string[]
  argue: string[]
}

export async function POST(request: NextRequest) {
  try {
    const { inputText, intensity, responseType }: GenerateRequest = await request.json()

    if (!inputText?.trim()) {
      return NextResponse.json(
        { error: '输入文本不能为空' },
        { status: 400 }
      )
    }

    if (!responseType || !['sweet', 'argue'].includes(responseType)) {
      return NextResponse.json(
        { error: '无效的回复类型' },
        { status: 400 }
      )
    }

    const apiKey = process.env.DEEPSEEK_API_KEY || process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY
    const apiUrl = process.env.DEEPSEEK_API_URL || process.env.NEXT_PUBLIC_DEEPSEEK_API_URL || 'https://openrouter.ai/api/v1/chat/completions'
    const model = process.env.DEEPSEEK_MODEL || process.env.NEXT_PUBLIC_DEEPSEEK_MODEL || 'deepseek/deepseek-chat'

    if (!apiKey) {
      console.error('API Key not found:', { apiKey: !!apiKey, apiUrl, model })
      return NextResponse.json(
        { error: 'API配置错误: 缺少API密钥' },
        { status: 500 }
      )
    }

    const sweetPrompt = `对方对我说："${inputText}"。请根据语气强烈程度${intensity}/10，生成3个甜蜜、撩人、温柔的回复。要求：
1. 每个回复都要很甜蜜，符合情侣间的对话
2. 根据强烈程度调整回复的亲密程度，${intensity}分表示${intensity <= 3 ? '温和甜蜜' : intensity <= 6 ? '中等甜腻' : '非常亲密撩人'}
3. 请直接返回3个回复，每个回复用换行分隔，不要编号
4. 回复要自然、有情感、不做作`

    const arguePrompt = `对方对我说："${inputText}"。请根据语气强烈程度${intensity}/10，生成3个犀利、聪明、有力的吵架回复。要求：
1. 每个回复都要机智有力，能够有效反击
2. 根据强烈程度调整回复的激烈程度，${intensity}分表示${intensity <= 3 ? '温和反驳' : intensity <= 6 ? '中等反击' : '强烈反击'}
3. 请直接返回3个回复，每个回复用换行分隔，不要编号
4. 回复要聪明、不失风度、有说服力`

    let responses: GenerateResponse = { sweet: [], argue: [] }

    if (responseType === 'sweet') {
      // 只生成甜蜜回复
      const sweetResponse = await callDeepseekAPI(sweetPrompt, apiKey, apiUrl, model)
      responses.sweet = sweetResponse.split('\n').filter((line: string) => line.trim()).slice(0, 3)
    } else if (responseType === 'argue') {
      // 只生成犀利反击
      const argueResponse = await callDeepseekAPI(arguePrompt, apiKey, apiUrl, model)
      responses.argue = argueResponse.split('\n').filter((line: string) => line.trim()).slice(0, 3)
    }

    return NextResponse.json(responses)
  } catch (error) {
    console.error('API调用失败:', error)
    return NextResponse.json(
      { error: '生成失败，请稍后重试' },
      { status: 500 }
    )
  }
}

async function callDeepseekAPI(prompt: string, apiKey: string, apiUrl: string, model: string) {
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://love-chat-assistant.com',
      'X-Title': 'Love Chat Assistant',
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000,
    }),
  })

  if (!response.ok) {
    throw new Error(`API调用失败: ${response.status}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}
