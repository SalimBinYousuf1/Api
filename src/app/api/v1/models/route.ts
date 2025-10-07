import { NextRequest, NextResponse } from 'next/server'
import { authenticateApiKey } from '@/lib/auth'

// OpenAI-compatible model types
interface OpenAIModel {
  id: string
  object: 'model'
  created: number
  owned_by: string
}

interface OpenAIModelsResponse {
  object: 'list'
  data: OpenAIModel[]
}

export async function GET(request: NextRequest) {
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

    // Only return the OLL model
    const response: OpenAIModelsResponse = {
      object: 'list',
      data: [
        {
          id: 'OLL',
          object: 'model',
          created: Math.floor(Date.now() / 1000),
          owned_by: 'SaLiM'
        }
      ]
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Models API error:', error)
    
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