'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Home, 
  MessageSquare, 
  Key, 
  CreditCard, 
  Settings, 
  FileText, 
  Users, 
  BarChart3,
  Bot,
  BookOpen,
  Shield,
  Terminal
} from 'lucide-react'

interface SidebarItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  description?: string
  badge?: string
}

const sidebarItems: SidebarItem[] = [
  {
    title: 'Dashboard',
    href: '/',
    icon: Home,
    description: 'Overview and quick actions'
  },
  {
    title: 'HeRoM Chat',
    href: '/chat',
    icon: Bot,
    description: 'Chat with AI assistant',
    badge: 'AI'
  },
  {
    title: 'API Platform',
    href: '/platform',
    icon: Shield,
    description: 'Manage API access'
  },
  {
    title: 'API Playground',
    href: '/playground',
    icon: Terminal,
    description: 'Test API endpoints',
    badge: 'NEW'
  },
  {
    title: 'API Keys',
    href: '/keys',
    icon: Key,
    description: 'Manage your API keys'
  },
  {
    title: 'Usage & Billing',
    href: '/billing',
    icon: CreditCard,
    description: 'Credits and payment history'
  },
  {
    title: 'Analytics',
    href: '/analytics',
    icon: BarChart3,
    description: 'Usage statistics'
  },
  {
    title: 'Documentation',
    href: '/docs',
    icon: BookOpen,
    description: 'API documentation'
  },
  {
    title: 'Settings',
    href: '/settings',
    icon: Settings,
    description: 'Account settings'
  }
]

const adminItems: SidebarItem[] = [
  {
    title: 'Admin Dashboard',
    href: '/admin',
    icon: Users,
    description: 'System administration'
  }
]

interface SidebarProps {
  className?: string
  isAdmin?: boolean
}

export function Sidebar({ className, isAdmin = false }: SidebarProps) {
  const pathname = usePathname()

  return (
    <div className={cn("pb-12 w-64", className)}>
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <div className="flex items-center pl-3 mb-6">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mr-3">
              <span className="text-primary-foreground font-bold text-sm">S</span>
            </div>
            <div>
              <h2 className="text-lg font-semibold">SaLiM</h2>
              <p className="text-xs text-muted-foreground">AI Platform</p>
            </div>
          </div>
          
          <div className="space-y-1">
            {sidebarItems.map((item) => (
              <Button
                key={item.href}
                variant={pathname === item.href ? "secondary" : "ghost"}
                className="w-full justify-start h-auto p-3"
                asChild
              >
                <Link href={item.href}>
                  <item.icon className="mr-3 h-4 w-4" />
                  <div className="flex-1 text-left">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{item.title}</span>
                      {item.badge && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {item.description}
                      </p>
                    )}
                  </div>
                </Link>
              </Button>
            ))}
          </div>
        </div>
        
        {isAdmin && (
          <div className="px-3 py-2">
            <div className="mb-2">
              <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Administration
              </h3>
            </div>
            <div className="space-y-1">
              {adminItems.map((item) => (
                <Button
                  key={item.href}
                  variant={pathname === item.href ? "secondary" : "ghost"}
                  className="w-full justify-start h-auto p-3"
                  asChild
                >
                  <Link href={item.href}>
                    <item.icon className="mr-3 h-4 w-4" />
                    <div className="flex-1 text-left">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{item.title}</span>
                      </div>
                      {item.description && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </Link>
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}