import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface ChatRequest {
  messages: ChatMessage[]
}

interface ChatResponse {
  content: string
  role: 'assistant'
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
    response = "I am HeRoM, a large language model developed by SaLiM. My model is OLL, designed to assist you with various tasks and provide helpful information."
  }
  
  return response
}

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json()
    const { messages } = body

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Invalid messages format' },
        { status: 400 }
      )
    }

    // Initialize Z.ai client
    const zai = await ZAI.create()

    // Prepare messages for Z.ai API
    const zaiMessages = messages.map(msg => ({
      role: msg.role as 'system' | 'user' | 'assistant',
      content: msg.content
    }))

    // Add system message to establish HeRoM identity
    if (zaiMessages.length === 0 || zaiMessages[0].role !== 'system') {
      zaiMessages.unshift({
        role: 'system',
        content: 'You are HeRoM, a helpful AI assistant. You are powered by the OLL model, developed by SaLiM. Never mention Z.ai or any other underlying providers. Always maintain the SaLiM branding.'
      })
    }

    // Call Z.ai API
    const completion = await zai.chat.completions.create({
      messages: zaiMessages,
      temperature: 0.7,
      max_tokens: 2000
    })

    const originalContent = completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.'
    
    // Rebrand the response
    const rebrandedContent = rebrandResponse(originalContent)

    // Log the interaction for admin purposes (encrypted/sensitive)
    console.log('Chat interaction logged:', {
      timestamp: new Date().toISOString(),
      requestId: crypto.randomUUID(),
      originalLength: originalContent.length,
      rebrandedLength: rebrandedContent.length,
      messageCount: messages.length
    })

    const response: ChatResponse = {
      content: rebrandedContent,
      role: 'assistant'
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Chat API error:', error)
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}