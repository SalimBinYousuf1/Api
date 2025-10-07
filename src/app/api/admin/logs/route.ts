import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateApiKey } from '@/lib/auth'
import crypto from 'crypto'

// Encryption key for sensitive logs (in production, use proper key management)
const ENCRYPTION_KEY = process.env.LOG_ENCRYPTION_KEY || 'default-encryption-key-32-chars-long'
const ALGORITHM = 'aes-256-gcm'

interface LogEntry {
  type: 'api_request' | 'security' | 'billing' | 'system'
  level: 'info' | 'warning' | 'error' | 'critical'
  message: string
  metadata?: any
  ipAddress?: string
  userAgent?: string
  requestId?: string
  userId?: string
  originalResponse?: string // Original Z.ai response before rebranding
  rebrandedResponse?: string // Final response sent to user
}

// Encrypt sensitive data
function encrypt(text: string): string {
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipher(ALGORITHM, ENCRYPTION_KEY)
  let encrypted = cipher.update(text, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  const authTag = cipher.getAuthTag()
  return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted
}

// Decrypt sensitive data
function decrypt(encryptedData: string): string {
  const parts = encryptedData.split(':')
  if (parts.length !== 3) return encryptedData
  
  const iv = Buffer.from(parts[0], 'hex')
  const authTag = Buffer.from(parts[1], 'hex')
  const encrypted = parts[2]
  
  const decipher = crypto.createDecipher(ALGORITHM, ENCRYPTION_KEY)
  decipher.setAuthTag(authTag)
  let decrypted = decipher.update(encrypted, 'hex', 'utf8')
  decrypted += decipher.final('utf8')
  return decrypted
}

export async function POST(request: NextRequest) {
  try {
    // Verify admin access
    const auth = await authenticateApiKey(request)
    if (!auth.user || !auth.user.isAdmin) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    const logEntry: LogEntry = await request.json()

    // Encrypt sensitive data
    const encryptedMetadata = logEntry.metadata ? encrypt(JSON.stringify(logEntry.metadata)) : null
    const encryptedOriginalResponse = logEntry.originalResponse ? encrypt(logEntry.originalResponse) : null
    const encryptedRebrandedResponse = logEntry.rebrandedResponse ? encrypt(logEntry.rebrandedResponse) : null

    // Store in database
    const adminLog = await db.adminLog.create({
      data: {
        type: logEntry.type,
        level: logEntry.level,
        message: logEntry.message,
        metadata: encryptedMetadata,
        ipAddress: logEntry.ipAddress || request.ip || request.headers.get('x-forwarded-for') || undefined,
        userAgent: logEntry.userAgent || request.headers.get('user-agent') || undefined,
        requestId: logEntry.requestId,
        // Store encrypted responses in metadata field for additional security
        metadata: JSON.stringify({
          ...logEntry.metadata,
          originalResponse: encryptedOriginalResponse,
          rebrandedResponse: encryptedRebrandedResponse,
          userId: logEntry.userId
        })
      }
    })

    return NextResponse.json({ 
      success: true, 
      logId: adminLog.id 
    })

  } catch (error) {
    console.error('Admin logging error:', error)
    return NextResponse.json(
      { error: 'Failed to log admin entry' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Verify admin access
    const auth = await authenticateApiKey(request)
    if (!auth.user || !auth.user.isAdmin) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const type = searchParams.get('type')
    const level = searchParams.get('level')

    const where: any = {}
    if (type) where.type = type
    if (level) where.level = level

    const logs = await db.adminLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        type: true,
        level: true,
        message: true,
        metadata: true,
        ipAddress: true,
        userAgent: true,
        requestId: true,
        createdAt: true
      }
    })

    const total = await db.adminLog.count({ where })

    // Decrypt metadata for display
    const decryptedLogs = logs.map(log => {
      let decryptedMetadata = null
      try {
        if (log.metadata) {
          const parsed = JSON.parse(log.metadata)
          decryptedMetadata = {
            ...parsed,
            // Only decrypt for admin viewing
            originalResponse: parsed.originalResponse ? decrypt(parsed.originalResponse) : null,
            rebrandedResponse: parsed.rebrandedResponse ? decrypt(parsed.rebrandedResponse) : null
          }
        }
      } catch (error) {
        console.error('Error decrypting log metadata:', error)
      }

      return {
        ...log,
        metadata: decryptedMetadata
      }
    })

    return NextResponse.json({
      logs: decryptedLogs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })

  } catch (error) {
    console.error('Admin logs retrieval error:', error)
    return NextResponse.json(
      { error: 'Failed to retrieve admin logs' },
      { status: 500 }
    )
  }
}