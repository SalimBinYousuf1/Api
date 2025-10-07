import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateApiKey } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    // For demo, we'll use a demo user ID
    const userId = 'demo-user-id'
    
    // Get real usage data from database
    const usageLogs = await db.usageLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 1000
    })

    const apiKeys = await db.apiKey.findMany({
      where: { userId },
      include: {
        _count: {
          select: {
            usageLogs: true
          }
        }
      }
    })

    // Calculate real statistics
    const totalRequests = usageLogs.length
    const successfulRequests = usageLogs.filter(log => log.success).length
    const totalTokens = usageLogs.reduce((sum, log) => sum + log.tokensUsed, 0)
    const totalCost = usageLogs.reduce((sum, log) => sum + log.cost, 0)
    const avgResponseTime = usageLogs.length > 0 
      ? usageLogs.reduce((sum, log) => sum + log.responseTime, 0) / usageLogs.length 
      : 0

    // Generate hourly data for the last 24 hours
    const hourlyData = []
    const now = new Date()
    for (let i = 23; i >= 0; i--) {
      const hour = new Date(now.getTime() - i * 60 * 60 * 1000)
      const hourStart = new Date(hour.getFullYear(), hour.getMonth(), hour.getDate(), hour.getHours(), 0, 0)
      const hourEnd = new Date(hour.getFullYear(), hour.getMonth(), hour.getDate(), hour.getHours(), 59, 59)
      
      const hourLogs = usageLogs.filter(log => {
        const logTime = new Date(log.createdAt)
        return logTime >= hourStart && logTime <= hourEnd
      })
      
      hourlyData.push({
        hour: hour.getHours(),
        requests: hourLogs.length,
        tokens: hourLogs.reduce((sum, log) => sum + log.tokensUsed, 0),
        cost: hourLogs.reduce((sum, log) => sum + log.cost, 0),
        avgResponseTime: hourLogs.length > 0 
          ? hourLogs.reduce((sum, log) => sum + log.responseTime, 0) / hourLogs.length 
          : 0
      })
    }

    // Endpoint distribution
    const endpointDistribution = usageLogs.reduce((acc, log) => {
      acc[log.endpoint] = (acc[log.endpoint] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    // Recent activity
    const recentActivity = usageLogs.slice(0, 10).map(log => ({
      id: log.id,
      endpoint: log.endpoint,
      success: log.success,
      responseTime: log.responseTime,
      tokensUsed: log.tokensUsed,
      cost: log.cost,
      timestamp: log.createdAt,
      errorMessage: log.errorMessage
    }))

    const analytics = {
      overview: {
        totalRequests,
        successRate: totalRequests > 0 ? (successfulRequests / totalRequests) * 100 : 0,
        totalTokens,
        totalCost,
        avgResponseTime: Math.round(avgResponseTime),
        activeKeys: apiKeys.filter(key => key.isActive).length
      },
      hourlyData,
      endpointDistribution: Object.entries(endpointDistribution).map(([endpoint, count]) => ({
        endpoint,
        count,
        percentage: totalRequests > 0 ? (count / totalRequests) * 100 : 0
      })),
      recentActivity,
      topEndpoints: Object.entries(endpointDistribution)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([endpoint, count]) => ({ endpoint, count }))
    }

    return NextResponse.json(analytics)
  } catch (error) {
    console.error('Analytics API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics data' },
      { status: 500 }
    )
  }
}