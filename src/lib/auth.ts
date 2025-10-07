import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'

export interface AuthenticatedUser {
  id: string
  email: string
  name: string | null
  credits: number
  isActive: boolean
  isAdmin: boolean
}

export interface ApiKeyInfo {
  id: string
  userId: string
  name: string | null
  isActive: boolean
}

// Extract API key from Authorization header
function extractApiKey(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization')
  if (!authHeader) return null
  
  const matches = authHeader.match(/^Bearer\s+(sk-[a-zA-Z0-9]+)$/)
  return matches ? matches[1] : null
}

// Authenticate API key and return user info
export async function authenticateApiKey(request: NextRequest): Promise<{
  user: AuthenticatedUser | null
  apiKey: ApiKeyInfo | null
  error: string | null
}> {
  const apiKey = extractApiKey(request)
  
  if (!apiKey) {
    return {
      user: null,
      apiKey: null,
      error: 'Missing or invalid API key format. Expected: Bearer sk-xxxx'
    }
  }

  try {
    // Hash the provided API key to compare with stored hash
    const apiKeyHash = await bcrypt.hash(apiKey, 10) // Note: In production, store proper hashes
    
    // Find API key in database (for demo, we'll search by prefix)
    const keyPrefix = apiKey.substring(0, 8)
    const storedApiKey = await db.apiKey.findFirst({
      where: {
        keyPrefix: keyPrefix,
        isActive: true
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            credits: true,
            isActive: true,
            isAdmin: true
          }
        }
      }
    })

    if (!storedApiKey) {
      return {
        user: null,
        apiKey: null,
        error: 'Invalid API key'
      }
    }

    // Verify the API key (simplified for demo)
    const isValid = await bcrypt.compare(apiKey, storedApiKey.keyHash)
    
    if (!isValid) {
      return {
        user: null,
        apiKey: null,
        error: 'Invalid API key'
      }
    }

    // Check if user is active
    if (!storedApiKey.user.isActive) {
      return {
        user: null,
        apiKey: null,
        error: 'User account is deactivated'
      }
    }

    // Update last used timestamp
    await db.apiKey.update({
      where: { id: storedApiKey.id },
      data: { lastUsed: new Date() }
    })

    return {
      user: storedApiKey.user,
      apiKey: {
        id: storedApiKey.id,
        userId: storedApiKey.userId,
        name: storedApiKey.name,
        isActive: storedApiKey.isActive
      },
      error: null
    }
  } catch (error) {
    console.error('Authentication error:', error)
    return {
      user: null,
      apiKey: null,
      error: 'Authentication failed'
    }
  }
}

// Generate new API key
export async function generateApiKey(userId: string, name?: string): Promise<string> {
  const apiKey = `sk-${uuidv4().replace(/-/g, '')}`
  const keyPrefix = apiKey.substring(0, 8)
  const keyHash = await bcrypt.hash(apiKey, 10)

  await db.apiKey.create({
    data: {
      keyHash,
      keyPrefix,
      name,
      userId
    }
  })

  return apiKey
}

// Log usage for billing and analytics
export async function logUsage({
  userId,
  apiKeyId,
  endpoint,
  tokensUsed,
  cost,
  requestIp,
  userAgent,
  responseTime,
  success,
  errorMessage
}: {
  userId: string
  apiKeyId?: string
  endpoint: string
  tokensUsed: number
  cost: number
  requestIp?: string
  userAgent?: string
  responseTime: number
  success: boolean
  errorMessage?: string
}) {
  try {
    await db.usageLog.create({
      data: {
        userId,
        apiKeyId,
        endpoint,
        tokensUsed,
        cost,
        requestIp,
        userAgent,
        responseTime,
        success,
        errorMessage
      }
    })

    // Deduct credits from user
    if (success && cost > 0) {
      await db.user.update({
        where: { id: userId },
        data: {
          credits: {
            decrement: cost
          }
        }
      })
    }
  } catch (error) {
    console.error('Failed to log usage:', error)
  }
}

// Calculate tokens and cost (simplified)
export function calculateTokensAndCost(content: string): { tokens: number; cost: number } {
  // Rough estimation: 1 token ≈ 4 characters
  const tokens = Math.ceil(content.length / 4)
  const cost = tokens * 0.0001 // $0.0001 per token (example rate)
  
  return { tokens, cost }
}