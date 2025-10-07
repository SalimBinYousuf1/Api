import { NextRequest, NextResponse } from 'next/server'
import { authenticateApiKey, logUsage } from '@/lib/auth'

// OpenAI-compatible embeddings types
interface OpenAIEmbeddingsRequest {
  model: string
  input: string | string[]
  encoding_format?: 'float' | 'base64'
  dimensions?: number
  user?: string
}

interface OpenAIEmbeddingData {
  object: 'embedding'
  embedding: number[]
  index: number
}

interface OpenAIEmbeddingsResponse {
  object: 'list'
  data: OpenAIEmbeddingData[]
  model: string
  usage: {
    prompt_tokens: number
    total_tokens: number
  }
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
    const body: OpenAIEmbeddingsRequest = await request.json()
    const { model = 'OLL', input, encoding_format = 'float' } = body

    if (!input) {
      return NextResponse.json(
        { 
          error: {
            message: 'Missing required parameter: input',
            type: 'invalid_request_error'
          }
        },
        { status: 400 }
      )
    }

    // Convert input to array if it's a string
    const inputs = Array.isArray(input) ? input : [input]
    
    // Calculate tokens (rough estimation)
    const totalTokens = inputs.reduce((sum, text) => sum + Math.ceil(text.length / 4), 0)
    const cost = totalTokens * 0.0001 // $0.0001 per token for embeddings

    // Check user credits
    if (auth.user.credits < cost) {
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

    // Generate mock embeddings (in production, you'd use a real embedding service)
    // For now, we'll create random embeddings of consistent size
    const embeddingSize = 1536 // Standard OpenAI embedding size
    const data: OpenAIEmbeddingData[] = inputs.map((text, index) => ({
      object: 'embedding' as const,
      embedding: Array.from({ length: embeddingSize }, () => Math.random() - 0.5),
      index
    }))

    // Create OpenAI-compatible response
    const response: OpenAIEmbeddingsResponse = {
      object: 'list',
      data,
      model: 'OLL',
      usage: {
        prompt_tokens: totalTokens,
        total_tokens: totalTokens
      }
    }

    // Log usage
    const responseTime = Date.now() - startTime
    await logUsage({
      userId: auth.user.id,
      apiKeyId: auth.apiKey.id,
      endpoint: '/v1/embeddings',
      tokensUsed: totalTokens,
      cost,
      requestIp: request.ip || request.headers.get('x-forwarded-for') || undefined,
      userAgent: request.headers.get('user-agent') || undefined,
      responseTime,
      success: true
    })

    return NextResponse.json(response)
  } catch (error) {
    console.error('Embeddings API error:', error)
    
    // Log failed request
    const responseTime = Date.now() - startTime
    try {
      const auth = await authenticateApiKey(request)
      if (auth.user && auth.apiKey) {
        await logUsage({
          userId: auth.user.id,
          apiKeyId: auth.apiKey.id,
          endpoint: '/v1/embeddings',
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