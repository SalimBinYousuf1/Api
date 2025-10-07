'use client'

import { MainLayout } from '@/components/layout/main-layout'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Copy, Check, BookOpen, Code, Terminal, Zap } from 'lucide-react'
import { useState } from 'react'

export default function DeveloperDocs() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const copyToClipboard = async (code: string, id: string) => {
    await navigator.clipboard.writeText(code)
    setCopiedCode(id)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const pythonExample = `import openai

# Configure the client to use SaLiM API
client = openai.OpenAI(
    api_key="sk-your-api-key-here",
    base_url="https://your-domain.salim.ai/api/v1"
)

# Chat completion
response = client.chat.completions.create(
    model="OLL",
    messages=[
        {"role": "user", "content": "Hello, how are you?"}
    ],
    temperature=0.7,
    max_tokens=1000
)

print(response.choices[0].message.content)

# List available models
models = client.models.list()
print(models.data)`

  const nodeExample = `const OpenAI = require('openai');

// Configure the client to use SaLiM API
const openai = new OpenAI({
  apiKey: 'sk-your-api-key-here',
  baseURL: 'https://your-domain.salim.ai/api/v1',
});

async function chatCompletion() {
  try {
    const response = await openai.chat.completions.create({
      model: 'OLL',
      messages: [
        { role: 'user', content: 'Hello, how are you?' }
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    console.log(response.choices[0].message.content);
  } catch (error) {
    console.error('Error:', error);
  }
}

// List available models
async function listModels() {
  try {
    const models = await openai.models.list();
    console.log(models.data);
  } catch (error) {
    console.error('Error:', error);
  }
}

chatCompletion();
listModels();`

  const curlExample = `# Chat completion
curl -X POST "https://your-domain.salim.ai/api/v1/chat/completions" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer sk-your-api-key-here" \\
  -d '{
    "model": "OLL",
    "messages": [
      {"role": "user", "content": "Hello, how are you?"}
    ],
    "temperature": 0.7,
    "max_tokens": 1000
  }'

# List available models
curl -X GET "https://your-domain.salim.ai/api/v1/models" \\
  -H "Authorization: Bearer sk-your-api-key-here"

# Generate embeddings
curl -X POST "https://your-domain.salim.ai/api/v1/embeddings" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer sk-your-api-key-here" \\
  -d '{
    "model": "OLL",
    "input": "Your text to embed"
  }'`

  const streamingExample = `import openai

client = openai.OpenAI(
    api_key="sk-your-api-key-here",
    base_url="https://your-domain.salim.ai/api/v1"
)

# Streaming chat completion
stream = client.chat.completions.create(
    model="OLL",
    messages=[
        {"role": "user", "content": "Write a short story"}
    ],
    stream=True
)

for chunk in stream:
    if chunk.choices[0].delta.content is not None:
        print(chunk.choices[0].delta.content, end="")`

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-12 pt-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            SaLiM API Documentation
          </h1>
          <p className="text-xl text-slate-600 mb-6">
            OpenAI-compatible API with the OLL model
          </p>
          <div className="flex justify-center gap-4">
            <Badge variant="secondary" className="text-sm">
              <Zap className="w-3 h-3 mr-1" />
              OpenAI Compatible
            </Badge>
            <Badge variant="secondary" className="text-sm">
              <Terminal className="w-3 h-3 mr-1" />
              REST API
            </Badge>
            <Badge variant="secondary" className="text-sm">
              <Code className="w-3 h-3 mr-1" />
              Multiple SDKs
            </Badge>
          </div>
        </div>

        {/* Quick Start */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Quick Start
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">1. Get Your API Key</h3>
              <p className="text-slate-600 mb-4">
                Sign up at <a href="#" className="text-primary hover:underline">app.salim.ai</a> to get your API key starting with <code className="bg-muted px-2 py-1 rounded">sk-</code>
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">2. Install OpenAI SDK</h3>
              <Tabs defaultValue="python" className="w-full">
                <TabsList>
                  <TabsTrigger value="python">Python</TabsTrigger>
                  <TabsTrigger value="node">Node.js</TabsTrigger>
                </TabsList>
                <TabsContent value="python">
                  <div className="relative">
                    <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                      <code>pip install openai</code>
                    </pre>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => copyToClipboard('pip install openai', 'install-python')}
                    >
                      {copiedCode === 'install-python' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </TabsContent>
                <TabsContent value="node">
                  <div className="relative">
                    <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                      <code>npm install openai</code>
                    </pre>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => copyToClipboard('npm install openai', 'install-node')}
                    >
                      {copiedCode === 'install-node' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            <div>
              <h3 className="font-semibold mb-2">3. Configure Client</h3>
              <p className="text-slate-600">
                Simply change the <code className="bg-muted px-2 py-1 rounded">base_url</code> to point to SaLiM API
              </p>
            </div>
          </CardContent>
        </Card>

        {/* API Examples */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code className="w-5 h-5" />
              Code Examples
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="python" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="python">Python</TabsTrigger>
                <TabsTrigger value="node">Node.js</TabsTrigger>
                <TabsTrigger value="curl">cURL</TabsTrigger>
              </TabsList>
              
              <TabsContent value="python" className="space-y-4">
                <div className="relative">
                  <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
                    <code>{pythonExample}</code>
                  </pre>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(pythonExample, 'python-example')}
                  >
                    {copiedCode === 'python-example' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="node" className="space-y-4">
                <div className="relative">
                  <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
                    <code>{nodeExample}</code>
                  </pre>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(nodeExample, 'node-example')}
                  >
                    {copiedCode === 'node-example' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="curl" className="space-y-4">
                <div className="relative">
                  <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
                    <code>{curlExample}</code>
                  </pre>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(curlExample, 'curl-example')}
                  >
                    {copiedCode === 'curl-example' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Streaming */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Streaming Responses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600 mb-4">
              Enable streaming for real-time responses:
            </p>
            <div className="relative">
              <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{streamingExample}</code>
              </pre>
              <Button
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2"
                onClick={() => copyToClipboard(streamingExample, 'streaming-example')}
              >
                {copiedCode === 'streaming-example' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* API Reference */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              API Reference
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Available Endpoints</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <code className="bg-muted px-2 py-1 rounded text-sm">POST /v1/chat/completions</code>
                    <span className="text-slate-600 text-sm">Chat completions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <code className="bg-muted px-2 py-1 rounded text-sm">GET /v1/models</code>
                    <span className="text-slate-600 text-sm">List available models</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <code className="bg-muted px-2 py-1 rounded text-sm">POST /v1/embeddings</code>
                    <span className="text-slate-600 text-sm">Generate embeddings</span>
                  </li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold mb-3">Model Information</h3>
                <ul className="space-y-2">
                  <li><strong>Model ID:</strong> <code className="bg-muted px-2 py-1 rounded">OLL</code></li>
                  <li><strong>Max Tokens:</strong> 2000</li>
                  <li><strong>Temperature Range:</strong> 0.0 - 2.0</li>
                  <li><strong>Provider:</strong> SaLiM</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Base URLs */}
        <Card>
          <CardHeader>
            <CardTitle>Base URLs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p><strong>Production:</strong> <code className="bg-muted px-2 py-1 rounded">https://api.salim.ai/api/v1</code></p>
              <p><strong>Development:</strong> <code className="bg-muted px-2 py-1 rounded">https://dev.salim.ai/api/v1</code></p>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}