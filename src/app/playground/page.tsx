'use client'

import { useState, useEffect } from 'react'
import { MainLayout } from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Play, 
  Code, 
  Terminal, 
  Copy, 
  Check, 
  Loader2,
  Zap,
  Globe,
  Key,
  Settings,
  FileText,
  AlertCircle
} from 'lucide-react'

interface ApiTest {
  id: string
  name: string
  method: string
  endpoint: string
  headers: Record<string, string>
  body: string
  response: string
  status: number
  duration: number
  timestamp: string
}

interface SavedTest {
  id: string
  name: string
  description: string
  method: string
  endpoint: string
  headers: Record<string, string>
  body: string
}

const PRESET_TESTS: SavedTest[] = [
  {
    id: '1',
    name: 'Basic Chat Completion',
    description: 'Simple chat completion with OLL model',
    method: 'POST',
    endpoint: '/v1/chat/completions',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer sk-your-api-key-here'
    },
    body: JSON.stringify({
      model: 'OLL',
      messages: [
        { role: 'user', content: 'Hello! How are you?' }
      ],
      max_tokens: 100
    }, null, 2)
  },
  {
    id: '2',
    name: 'List Available Models',
    description: 'Get list of available models',
    method: 'GET',
    endpoint: '/v1/models',
    headers: {
      'Authorization': 'Bearer sk-your-api-key-here'
    },
    body: ''
  },
  {
    id: '3',
    name: 'Generate Embeddings',
    description: 'Create text embeddings',
    method: 'POST',
    endpoint: '/v1/embeddings',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer sk-your-api-key-here'
    },
    body: JSON.stringify({
      model: 'OLL',
      input: 'The quick brown fox jumps over the lazy dog'
    }, null, 2)
  },
  {
    id: '4',
    name: 'Streaming Chat',
    description: 'Streaming chat completion',
    method: 'POST',
    endpoint: '/v1/chat/completions',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer sk-your-api-key-here'
    },
    body: JSON.stringify({
      model: 'OLL',
      messages: [
        { role: 'user', content: 'Write a short poem about AI' }
      ],
      stream: true,
      max_tokens: 200
    }, null, 2)
  }
]

export default function ApiPlayground() {
  const [apiKey, setApiKey] = useState('')
  const [method, setMethod] = useState('POST')
  const [endpoint, setEndpoint] = useState('/v1/chat/completions')
  const [headers, setHeaders] = useState('{"Content-Type": "application/json"}')
  const [body, setBody] = useState(JSON.stringify({
    model: 'OLL',
    messages: [
      { role: 'user', content: 'Hello! How are you?' }
    ],
    max_tokens: 100
  }, null, 2))
  const [response, setResponse] = useState('')
  const [status, setStatus] = useState<number | null>(null)
  const [duration, setDuration] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [testHistory, setTestHistory] = useState<ApiTest[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Load saved API key from localStorage
    const savedKey = localStorage.getItem('salim-api-key')
    if (savedKey) {
      setApiKey(savedKey)
    }
  }, [])

  const saveApiKey = (key: string) => {
    localStorage.setItem('salim-api-key', key)
    setApiKey(key)
  }

  const loadPresetTest = (test: SavedTest) => {
    setMethod(test.method)
    setEndpoint(test.endpoint)
    setHeaders(JSON.stringify(test.headers, null, 2))
    setBody(test.body)
  }

  const executeTest = async () => {
    setLoading(true)
    setError(null)
    setResponse('')
    setStatus(null)
    setDuration(null)

    const startTime = Date.now()

    try {
      let parsedHeaders = {}
      try {
        parsedHeaders = JSON.parse(headers)
      } catch (e) {
        throw new Error('Invalid JSON in headers')
      }

      // Add API key to headers
      if (apiKey) {
        parsedHeaders['Authorization'] = `Bearer ${apiKey}`
      }

      const requestOptions: RequestInit = {
        method,
        headers: parsedHeaders,
      }

      if (method !== 'GET' && body) {
        try {
          requestOptions.body = body
        } catch (e) {
          throw new Error('Invalid JSON in body')
        }
      }

      const response = await fetch(`/api${endpoint}`, requestOptions)
      const endTime = Date.now()
      
      const responseText = await response.text()
      
      try {
        // Try to parse as JSON for pretty formatting
        const jsonResponse = JSON.parse(responseText)
        setResponse(JSON.stringify(jsonResponse, null, 2))
      } catch {
        // If not JSON, display as plain text
        setResponse(responseText)
      }
      
      setStatus(response.status)
      setDuration(endTime - startTime)

      // Add to history
      const testResult: ApiTest = {
        id: Date.now().toString(),
        name: `${method} ${endpoint}`,
        method,
        endpoint,
        headers: parsedHeaders,
        body,
        response: responseText,
        status: response.status,
        duration: endTime - startTime,
        timestamp: new Date().toISOString()
      }

      setTestHistory(prev => [testResult, ...prev.slice(0, 9)]) // Keep last 10 tests

    } catch (error) {
      console.error('Test execution error:', error)
      setError(error instanceof Error ? error.message : 'Unknown error occurred')
      setResponse(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }, null, 2))
      setStatus(500)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const generateCurlCommand = () => {
    let curl = `curl -X ${method} \\\n`
    const baseUrl = typeof window !== 'undefined' 
      ? `${window.location.protocol}//${window.location.host}/api${endpoint}`
      : `https://t0kf382nk4z1-deploy.space.z.ai/api${endpoint}`
    curl += `  "${baseUrl}" \\\n`
    
    let parsedHeaders = {}
    try {
      parsedHeaders = JSON.parse(headers)
    } catch {}
    
    if (apiKey) {
      parsedHeaders['Authorization'] = `Bearer ${apiKey}`
    }
    
    Object.entries(parsedHeaders).forEach(([key, value]) => {
      curl += `  -H "${key}: ${value}" \\\n`
    })
    
    if (method !== 'GET' && body) {
      curl += `  -d '${body}'`
    }
    
    return curl
  }

  const getStatusColor = (status: number | null) => {
    if (!status) return 'text-gray-500'
    if (status >= 200 && status < 300) return 'text-green-600'
    if (status >= 300 && status < 400) return 'text-yellow-600'
    if (status >= 400 && status < 500) return 'text-orange-600'
    return 'text-red-600'
  }

  return (
    <MainLayout>
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">API Playground</h2>
            <p className="text-muted-foreground">
              Test the SaLiM API endpoints in real-time
            </p>
          </div>
          <Badge variant="secondary" className="text-sm">
            <Terminal className="w-3 h-3 mr-1" />
            Interactive Testing
          </Badge>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Request Configuration */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Request Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="apiKey">API Key</Label>
                  <div className="flex gap-2">
                    <Input
                      id="apiKey"
                      type="password"
                      placeholder="sk-your-api-key-here"
                      value={apiKey}
                      onChange={(e) => saveApiKey(e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      onClick={() => window.open('/platform', '_blank')}
                    >
                      <Key className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="method">Method</Label>
                    <Select value={method} onValueChange={setMethod}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GET">GET</SelectItem>
                        <SelectItem value="POST">POST</SelectItem>
                        <SelectItem value="PUT">PUT</SelectItem>
                        <SelectItem value="DELETE">DELETE</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="endpoint">Endpoint</Label>
                    <Input
                      id="endpoint"
                      value={endpoint}
                      onChange={(e) => setEndpoint(e.target.value)}
                      placeholder="/v1/chat/completions"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="headers">Headers (JSON)</Label>
                  <Textarea
                    id="headers"
                    value={headers}
                    onChange={(e) => setHeaders(e.target.value)}
                    placeholder='{"Content-Type": "application/json"}'
                    className="font-mono text-sm h-24"
                  />
                </div>

                {method !== 'GET' && (
                  <div>
                    <Label htmlFor="body">Body (JSON)</Label>
                    <Textarea
                      id="body"
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      placeholder='{"model": "OLL", "messages": [...]}'
                      className="font-mono text-sm h-32"
                    />
                  </div>
                )}

                <Button 
                  onClick={executeTest} 
                  disabled={loading || !apiKey}
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Executing...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      Execute Request
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Preset Tests */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Preset Tests
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {PRESET_TESTS.map((test) => (
                    <Button
                      key={test.id}
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => loadPresetTest(test)}
                    >
                      <div className="text-left">
                        <div className="font-medium">{test.name}</div>
                        <div className="text-xs text-muted-foreground">{test.description}</div>
                      </div>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Response */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Response
                  </CardTitle>
                  {status && (
                    <div className="flex items-center gap-2">
                      <Badge variant={status >= 200 && status < 300 ? "default" : "destructive"}>
                        {status}
                      </Badge>
                      {duration && (
                        <span className="text-sm text-muted-foreground">
                          {duration}ms
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {response ? (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Response Body</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(response, 'response')}
                      >
                        {copied === 'response' ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                    <Textarea
                      value={response}
                      readOnly
                      className="font-mono text-sm h-64"
                    />
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Terminal className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Execute a request to see the response here</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* cURL Command */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5" />
                  cURL Command
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Command</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(generateCurlCommand(), 'curl')}
                    >
                      {copied === 'curl' ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                  <Textarea
                    value={generateCurlCommand()}
                    readOnly
                    className="font-mono text-sm h-32"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Test History */}
        {testHistory.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Recent Tests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {testHistory.map((test) => (
                  <div key={test.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline">{test.method}</Badge>
                      <div>
                        <p className="font-medium">{test.endpoint}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(test.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-medium ${getStatusColor(test.status)}`}>
                        {test.status}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {test.duration}ms
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  )
}