'use client'

import { MainLayout } from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Bot, 
  Shield, 
  Key, 
  BarChart3, 
  ArrowRight, 
  Zap,
  Globe,
  Users,
  DollarSign
} from 'lucide-react'

export default function Home() {
  return (
    <MainLayout>
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
        {/* Hero Section */}
        <div className="text-center space-y-4 py-12">
          <div className="flex justify-center items-center gap-2 mb-4">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xl">S</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold">SaLiM</h1>
          </div>
          <h2 className="text-xl md:text-2xl text-muted-foreground">
            OpenAI-Compatible AI Platform with OLL Model
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Build powerful AI applications with our rebranded platform. 
            Get instant access to the OLL model with full OpenAI SDK compatibility.
          </p>
          <div className="flex justify-center gap-4 pt-4">
            <Button size="lg" asChild>
              <a href="/platform">
                Get Started
                <ArrowRight className="w-4 h-4 ml-2" />
              </a>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <a href="/docs">
                View Documentation
              </a>
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">API Calls</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">99.9%</div>
              <p className="text-xs text-muted-foreground">
                Uptime guarantee
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Response Time</CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">&lt;500ms</div>
              <p className="text-xs text-muted-foreground">
                Average latency
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Model</CardTitle>
              <Bot className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">OLL</div>
              <p className="text-xs text-muted-foreground">
                Advanced AI model
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Compatibility</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">100%</div>
              <p className="text-xs text-muted-foreground">
                OpenAI compatible
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Features Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="w-5 h-5" />
                HeRoM Assistant
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Chat with our AI assistant powered by the OLL model. 
                Experience natural conversations and intelligent responses.
              </p>
              <Button variant="outline" className="w-full" asChild>
                <a href="/chat">
                  Try HeRoM
                  <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5" />
                API Keys
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Generate secure API keys instantly. 
                Manage multiple keys for different projects and environments.
              </p>
              <Button variant="outline" className="w-full" asChild>
                <a href="/platform">
                  Manage Keys
                  <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Monitor your API usage, track costs, and analyze performance 
                with real-time analytics.
              </p>
              <Button variant="outline" className="w-full" asChild>
                <a href="/analytics">
                  View Analytics
                  <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <Card className="bg-gradient-to-r from-primary/10 to-primary/5">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Ready to get started?</CardTitle>
            <p className="text-muted-foreground">
              Join thousands of developers using SaLiM for their AI applications
            </p>
          </CardHeader>
          <CardContent className="text-center">
            <div className="flex justify-center gap-4">
              <Button size="lg" asChild>
                <a href="/platform">
                  Start Building
                  <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <a href="/docs">
                  Read Docs
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Features List */}
        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Developer Features</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Badge variant="secondary">✓</Badge>
                <span>OpenAI SDK compatibility</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="secondary">✓</Badge>
                <span>RESTful API endpoints</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="secondary">✓</Badge>
                <span>Real-time streaming support</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="secondary">✓</Badge>
                <span>Comprehensive documentation</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Platform Features</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Badge variant="secondary">✓</Badge>
                <span>Pay-as-you-go pricing</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="secondary">✓</Badge>
                <span>Usage analytics</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="secondary">✓</Badge>
                <span>Secure API key management</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="secondary">✓</Badge>
                <span>99.9% uptime SLA</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}