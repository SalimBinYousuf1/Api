import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generateApiKey } from '@/lib/auth'

interface CreateKeyRequest {
  name?: string
}

export async function POST(request: NextRequest) {
  try {
    // For demo purposes, we'll get user ID from a header
    // In production, use proper authentication (JWT, session, etc.)
    const userId = request.headers.get('x-user-id')
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User authentication required' },
        { status: 401 }
      )
    }

    // Verify user exists
    const user = await db.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const body: CreateKeyRequest = await request.json()
    const { name } = body

    // Generate new API key
    const apiKey = await generateApiKey(userId, name)

    return NextResponse.json({
      message: 'API key created successfully',
      apiKey,
      name
    })
  } catch (error) {
    console.error('Create API key error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id')
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User authentication required' },
        { status: 401 }
      )
    }

    // Get user's API keys
    const apiKeys = await db.apiKey.findMany({
      where: { userId },
      select: {
        id: true,
        keyPrefix: true,
        name: true,
        isActive: true,
        lastUsed: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            usageLogs: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({
      apiKeys: apiKeys.map(key => ({
        ...key,
        usageCount: key._count.usageLogs
      }))
    })
  } catch (error) {
    console.error('Get API keys error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}