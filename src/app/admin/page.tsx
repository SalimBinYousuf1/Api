'use client'

import { MainLayout } from '@/components/layout/main-layout'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Users, Key, DollarSign, Activity, Search, Eye, ToggleLeft, ToggleRight } from 'lucide-react'

interface User {
  id: string
  email: string
  name: string | null
  credits: number
  isActive: boolean
  isAdmin: boolean
  createdAt: string
  _count: {
    apiKeys: number
    usageLogs: number
  }
}

interface ApiKey {
  id: string
  keyPrefix: string
  name: string | null
  isActive: boolean
  lastUsed: string | null
  createdAt: string
  user: {
    email: string
    name: string | null
  }
  _count: {
    usageLogs: number
  }
}

interface UsageLog {
  id: string
  endpoint: string
  tokensUsed: number
  cost: number
  success: boolean
  createdAt: string
  user: {
    email: string
    name: string | null
  }
}

export default function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([])
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])
  const [usageLogs, setUsageLogs] = useState<UsageLog[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)

  // Mock data for demonstration
  useEffect(() => {
    const mockUsers: User[] = [
      {
        id: '1',
        email: 'admin@salim.ai',
        name: 'Admin User',
        credits: 1000,
        isActive: true,
        isAdmin: true,
        createdAt: '2024-01-01T00:00:00Z',
        _count: { apiKeys: 3, usageLogs: 150 }
      },
      {
        id: '2',
        email: 'user@example.com',
        name: 'Regular User',
        credits: 25.50,
        isActive: true,
        isAdmin: false,
        createdAt: '2024-01-15T00:00:00Z',
        _count: { apiKeys: 1, usageLogs: 45 }
      }
    ]

    const mockApiKeys: ApiKey[] = [
      {
        id: '1',
        keyPrefix: 'sk-12345678',
        name: 'Production Key',
        isActive: true,
        lastUsed: '2024-01-20T10:30:00Z',
        createdAt: '2024-01-01T00:00:00Z',
        user: { email: 'admin@salim.ai', name: 'Admin User' },
        _count: { usageLogs: 150 }
      },
      {
        id: '2',
        keyPrefix: 'sk-87654321',
        name: 'Development Key',
        isActive: true,
        lastUsed: '2024-01-19T15:45:00Z',
        createdAt: '2024-01-15T00:00:00Z',
        user: { email: 'user@example.com', name: 'Regular User' },
        _count: { usageLogs: 45 }
      }
    ]

    const mockUsageLogs: UsageLog[] = [
      {
        id: '1',
        endpoint: '/v1/chat/completions',
        tokensUsed: 150,
        cost: 0.015,
        success: true,
        createdAt: '2024-01-20T10:30:00Z',
        user: { email: 'admin@salim.ai', name: 'Admin User' }
      },
      {
        id: '2',
        endpoint: '/v1/models',
        tokensUsed: 0,
        cost: 0,
        success: true,
        createdAt: '2024-01-20T10:25:00Z',
        user: { email: 'user@example.com', name: 'Regular User' }
      }
    ]

    setUsers(mockUsers)
    setApiKeys(mockApiKeys)
    setUsageLogs(mockUsageLogs)
    setLoading(false)
  }, [])

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    // In production, this would call an API endpoint
    setUsers(users.map(user => 
      user.id === userId ? { ...user, isActive: !currentStatus } : user
    ))
  }

  const totalUsers = users.length
  const activeUsers = users.filter(u => u.isActive).length
  const totalApiKeys = apiKeys.length
  const totalUsage = usageLogs.reduce((sum, log) => sum + log.cost, 0)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-lg">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">SaLiM Admin Dashboard</h1>
          <p className="text-gray-600">Manage users, API keys, and monitor usage</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalUsers}</div>
              <p className="text-xs text-muted-foreground">
                {activeUsers} active users
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">API Keys</CardTitle>
              <Key className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalApiKeys}</div>
              <p className="text-xs text-muted-foreground">
                Active keys
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Usage</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalUsage.toFixed(4)}</div>
              <p className="text-xs text-muted-foreground">
                Lifetime revenue
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">API Requests</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{usageLogs.length}</div>
              <p className="text-xs text-muted-foreground">
                Total requests
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="users" className="space-y-4">
          <TabsList>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="keys">API Keys</TabsTrigger>
            <TabsTrigger value="usage">Usage Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  User Management
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4" />
                  <Input
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Credits</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>API Keys</TableHead>
                      <TableHead>Usage</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{user.name || user.email}</div>
                            <div className="text-sm text-muted-foreground">{user.email}</div>
                            {user.isAdmin && (
                              <Badge variant="secondary" className="mt-1">Admin</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>${user.credits.toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant={user.isActive ? "default" : "secondary"}>
                            {user.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>{user._count.apiKeys}</TableCell>
                        <TableCell>{user._count.usageLogs}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleUserStatus(user.id, user.isActive)}
                          >
                            {user.isActive ? (
                              <ToggleRight className="h-4 w-4" />
                            ) : (
                              <ToggleLeft className="h-4 w-4" />
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="keys" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5" />
                  API Keys
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Key Prefix</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Last Used</TableHead>
                      <TableHead>Usage Count</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {apiKeys.map((apiKey) => (
                      <TableRow key={apiKey.id}>
                        <TableCell className="font-mono">{apiKey.keyPrefix}...</TableCell>
                        <TableCell>{apiKey.name || 'Unnamed'}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{apiKey.user.name}</div>
                            <div className="text-sm text-muted-foreground">{apiKey.user.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={apiKey.isActive ? "default" : "secondary"}>
                            {apiKey.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {apiKey.lastUsed ? new Date(apiKey.lastUsed).toLocaleDateString() : 'Never'}
                        </TableCell>
                        <TableCell>{apiKey._count.usageLogs}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="usage" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Usage Logs
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Time</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Endpoint</TableHead>
                      <TableHead>Tokens</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {usageLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>{new Date(log.createdAt).toLocaleString()}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{log.user.name}</div>
                            <div className="text-sm text-muted-foreground">{log.user.email}</div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono">{log.endpoint}</TableCell>
                        <TableCell>{log.tokensUsed}</TableCell>
                        <TableCell>${log.cost.toFixed(4)}</TableCell>
                        <TableCell>
                          <Badge variant={log.success ? "default" : "destructive"}>
                            {log.success ? "Success" : "Error"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}