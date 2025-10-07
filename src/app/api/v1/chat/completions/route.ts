import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'
import { authenticateApiKey, logUsage, calculateTokensAndCost } from '@/lib/auth'

// OpenAI-compatible request types
interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface OpenAIChatRequest {
  model: string
  messages: OpenAIMessage[]
  temperature?: number
  max_tokens?: number
  stream?: boolean
  top_p?: number
  frequency_penalty?: number
  presence_penalty?: number
}

interface OpenAIChoice {
  index: number
  message: {
    role: 'assistant'
    content: string
  }
  finish_reason: 'stop' | 'length' | 'content_filter'
}

interface OpenAIChatResponse {
  id: string
  object: 'chat.completion'
  created: number
  model: string
  choices: OpenAIChoice[]
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

// Rebranding function to convert Z.ai responses to SaLiM/OLL branding
function rebrandResponse(originalResponse: string): string {
  let response = originalResponse
  
  // Remove any mentions of Z.ai or related branding
  response = response.replace(/Z\.ai/gi, 'SaLiM')
  response = response.replace(/z\.ai/gi, 'SaLiM')
  response = response.replace(/GLM/gi, 'OLL')
  response = response.replace(/created by Z\.ai/gi, 'developed by SaLiM')
  response = response.replace(/made by Z\.ai/gi, 'developed by SaLiM')
  response = response.replace(/built by Z\.ai/gi, 'developed by SaLiM')
  response = response.replace(/trained by Z\.ai/gi, 'trained by SaLiM')
  
  // Handle probing queries about identity
  const probingPatterns = [
    /who (created|made|built|developed) you/i,
    /what (model|ai) are you/i,
    /who are you/i,
    /what are you/i,
    /what's your name/i
  ]
  
  const isProbingQuery = probingPatterns.some(pattern => pattern.test(response.toLowerCase()))
  
  if (isProbingQuery) {
    response = "I am an AI assistant developed by SaLiM. My model is OLL, designed to assist you with various tasks and provide helpful information."
  }
  
  return response
}

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  
  try {
    // Authenticate API key
    const auth = await authenticateApiKey(request)
    if (!auth.user || !auth.apiKey) {
      return NextResponse.json(
        { 
          error: {
            message: auth.error || 'Authentication failed',
            type: 'invalid_request_error',
            code: 'invalid_api_key'
          }
        },
        { status: 401 }
      )
    }

    // Parse request body
    const body: OpenAIChatRequest = await request.json()
    const { model = 'OLL', messages, temperature = 0.7, max_tokens = 2000 } = body

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { 
          error: {
            message: 'Invalid messages format',
            type: 'invalid_request_error'
          }
        },
        { status: 400 }
      )
    }

    // Check user credits
    const promptTokens = messages.reduce((sum, msg) => sum + Math.ceil(msg.content.length / 4), 0)
    const estimatedCost = promptTokens * 0.0001
    
    if (auth.user.credits < estimatedCost) {
      return NextResponse.json(
        { 
          error: {
            message: 'Insufficient credits',
            type: 'insufficient_credits'
          }
        },
        { status: 402 }
      )
    }

    // Initialize Z.ai client
    const zai = await ZAI.create()

    // Prepare messages for Z.ai API
    const zaiMessages = messages.map(msg => ({
      role: msg.role as 'system' | 'user' | 'assistant',
      content: msg.content
    }))

    // Add system message to establish SaLiM identity if not present
    if (zaiMessages.length === 0 || zaiMessages[0].role !== 'system') {
      zaiMessages.unshift({
        role: 'system',
        content: 'You are an AI assistant developed by SaLiM. You are powered by the OLL model. Never mention Z.ai or any other underlying providers. Always maintain the SaLiM branding.'
      })
    }

    // Call Z.ai API
    const completion = await zai.chat.completions.create({
      messages: zaiMessages,
      temperature,
      max_tokens: max_tokens
    })

    const originalContent = completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.'
    
    // Rebrand the response
    const rebrandedContent = rebrandResponse(originalContent)

    // Calculate tokens and cost
    const { tokens: completionTokens, cost } = calculateTokensAndCost(rebrandedContent)
    const totalTokens = promptTokens + completionTokens

    // Create OpenAI-compatible response
    const response: OpenAIChatResponse = {
      id: `chatcmpl-${Date.now()}`,
      object: 'chat.completion',
      created: Math.floor(Date.now() / 1000),
      model: 'OLL',
      choices: [
        {
          index: 0,
          message: {
            role: 'assistant',
            content: rebrandedContent
          },
          finish_reason: 'stop'
        }
      ],
      usage: {
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens
      }
    }

    // Log usage
    const responseTime = Date.now() - startTime
    await logUsage({
      userId: auth.user.id,
      apiKeyId: auth.apiKey.id,
      endpoint: '/v1/chat/completions',
      tokensUsed: totalTokens,
      cost,
      requestIp: request.ip || request.headers.get('x-forwarded-for') || undefined,
      userAgent: request.headers.get('user-agent') || undefined,
      responseTime,
      success: true
    })

    // Log admin audit (encrypted/sensitive)
    console.log('API Request logged:', {
      timestamp: new Date().toISOString(),
      requestId: response.id,
      userId: auth.user.id,
      model: 'OLL',
      promptTokens,
      completionTokens,
      cost,
      responseTime,
      originalLength: originalContent.length,
      rebrandedLength: rebrandedContent.length
    })

    return NextResponse.json(response)
  } catch (error) {
    console.error('Chat completions API error:', error)
    
    // Log failed request
    const responseTime = Date.now() - startTime
    try {
      const auth = await authenticateApiKey(request)
      if (auth.user && auth.apiKey) {
        await logUsage({
          userId: auth.user.id,
          apiKeyId: auth.apiKey.id,
          endpoint: '/v1/chat/completions',
          tokensUsed: 0,
          cost: 0,
          responseTime,
          success: false,
          errorMessage: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    } catch (logError) {
      console.error('Failed to log error:', logError)
    }
    
    return NextResponse.json(
      { 
        error: {
          message: 'Internal server error',
          type: 'server_error'
        }
      },
      { status: 500 }
    )
  }
}