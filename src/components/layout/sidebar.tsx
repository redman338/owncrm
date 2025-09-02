'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/contexts/language-context'
import {
  BarChart3,
  Building2,
  CreditCard,
  DollarSign,
  FileText,
  Home,
  LogOut,
  Menu,
  Settings,
  TrendingUp,
  Users,
  Wallet,
  X,
  Languages,
} from 'lucide-react'

const getMenuItems = (t: (key: string) => string) => [
  {
    title: t('nav.dashboard'),
    href: '/dashboard',
    icon: Home,
  },
  {
    title: t('nav.transactions'),
    href: '/transactions',
    icon: DollarSign,
  },
  {
    title: t('nav.incomeSources'),
    href: '/sources',
    icon: TrendingUp,
  },
  {
    title: t('nav.bankCredits'),
    href: '/credits',
    icon: CreditCard,
  },
  {
    title: t('nav.analytics'),
    href: '/analytics',
    icon: BarChart3,
  },
  {
    title: t('nav.businessCanvas'),
    href: '/canvas',
    icon: FileText,
  },
  {
    title: t('nav.clients'),
    href: '/clients',
    icon: Users,
  },
  {
    title: t('nav.properties'),
    href: '/properties',
    icon: Building2,
  },
]

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const { language, setLanguage, t } = useLanguage()

  const menuItems = getMenuItems(t)

  const handleSignOut = () => {
    signOut({ callbackUrl: '/auth/signin' })
  }

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'es' : 'en')
  }

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden"
        onClick={() => setIsOpen(true)}
      >
        <Menu className="h-6 w-6" />
      </Button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-screen w-64 transform bg-white shadow-lg transition-transform duration-200 ease-in-out md:relative md:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          className
        )}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b p-6">
            <div className="flex items-center space-x-2">
              <Wallet className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">OwnCRM</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 px-3 py-4">
            {menuItems.map((item) => {
              const isActive = pathname === item.href
              const Icon = item.icon

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center space-x-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  )}
                  onClick={() => setIsOpen(false)}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.title}</span>
                </Link>
              )
            })}
          </nav>

          {/* Footer */}
          <div className="border-t p-4 space-y-2">
            {/* Language Switch */}
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={toggleLanguage}
            >
              <Languages className="h-5 w-5 mr-3" />
              <span className="flex items-center justify-between w-full">
                <span>{t('general.language')}</span>
                <span className="text-xs bg-gray-200 px-2 py-1 rounded uppercase font-medium">
                  {language}
                </span>
              </span>
            </Button>
            
            <Link
              href="/settings"
              className={cn(
                'flex items-center space-x-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                pathname === '/settings'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
              )}
              onClick={() => setIsOpen(false)}
            >
              <Settings className="h-5 w-5" />
              <span>{t('nav.settings')}</span>
            </Link>
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={handleSignOut}
            >
              <LogOut className="h-5 w-5 mr-3" />
              {t('nav.signOut')}
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}