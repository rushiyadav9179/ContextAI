import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

import {
  FileText,
  FlaskConical,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
} from 'lucide-react'

import { BrandLogo } from '@/components/layout/BrandLogo'
import { cn } from '@/lib/cn'

const NAV_ITEMS = [
  {
    to: '/chat',
    label: 'Chat',
    shortLabel: 'Chat',
    icon: MessageSquare,
  },
  {
    to: '/library',
    label: 'Documents',
    shortLabel: 'Library',
    icon: FileText,
  },
  {
    to: '/playground',
    label: 'RAG Studio',
    shortLabel: 'Studio',
    icon: FlaskConical,
  },
] as const

export function AppShell() {

  const [collapsed, setCollapsed] = useState(false)

  const location = useLocation()
  const isChatRoute = location.pathname.startsWith('/chat')

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-canvas text-ink">

      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 flex-col border-r border-line bg-surface-subtle md:flex transition-[width] duration-200',
          collapsed ? 'w-[68px]' : 'w-[224px]',
        )}
      >

        {/* Brand */}
        <div
          className={cn(
            'flex h-20 items-center px-4',
            collapsed ? 'justify-center' : 'justify-between',
          )}
        >
          <BrandLogo compact={collapsed} to="/chat" />

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="rounded-lg p-2 text-ink-subtle hover:bg-surface-muted"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Expand sidebar"
            className="mx-auto mb-4 rounded-lg p-2 text-ink-subtle hover:bg-surface-muted"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}

        {/* Primary navigation */}
        <nav
          aria-label="Primary navigation"
          className="flex-1 space-y-1 px-3"
        >

          {NAV_ITEMS.map((item) => {

            const Icon = item.icon

            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={item.label}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors',
                    collapsed && 'justify-center px-0',
                    isActive
                      ? 'bg-accent-soft text-accent'
                      : 'text-ink-muted hover:bg-surface-muted hover:text-ink',
                  )
                }
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />

                {!collapsed && <span>{item.label}</span>}

              </NavLink>
            )
          })}

        </nav>

        {/* Bottom settings */}
        <div className="p-3">

          <NavLink
            to="/settings"
            title="Settings"
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-3 text-sm',
                collapsed && 'justify-center px-0',
                isActive
                  ? 'bg-accent-soft text-accent'
                  : 'text-ink-muted hover:bg-surface-muted',
              )
            }
          >
            <Settings className="h-[18px] w-[18px] shrink-0" />

            {!collapsed && <span>Settings</span>}

          </NavLink>

        </div>

      </aside>

      {/* Main workspace */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

        {/* Mobile header */}
        {!isChatRoute && (
          <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-surface px-4 md:hidden">

            <BrandLogo to="/chat" />

            <NavLink
              to="/settings"
              aria-label="Settings"
              className="rounded-lg p-2 text-ink-muted"
            >
              <Settings className="h-5 w-5" />
            </NavLink>

          </header>
        )}

        <main
          className={cn(
            'min-w-0 flex-1',
            isChatRoute
              ? 'flex flex-col overflow-hidden'
              : 'overflow-y-auto pb-20 md:pb-0',
          )}
        >
          <Outlet />
        </main>

        {/* Mobile navigation */}
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-surface md:hidden pb-safe"
        >

          {[
            ...NAV_ITEMS,
            {
              to: '/settings',
              label: 'Settings',
              shortLabel: 'Settings',
              icon: Settings,
            },
          ].map((item) => {

            const Icon = item.icon

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[52px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium',
                    isActive
                      ? 'text-accent'
                      : 'text-ink-subtle',
                  )
                }
              >
                <Icon className="h-5 w-5" />
                <span>{item.shortLabel}</span>
              </NavLink>
            )
          })}

        </nav>

      </div>
    </div>
  )
}