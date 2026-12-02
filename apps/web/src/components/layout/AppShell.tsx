import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  FileText,
  FlaskConical,
  Home,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
} from 'lucide-react'
import { BrandLogo } from '@/components/layout/BrandLogo'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/cn'

const NAV_ITEMS = [
  { to: '/chat', label: 'Chat', shortLabel: 'Chat', icon: MessageSquare },
  { to: '/library', label: 'Documents', shortLabel: 'Library', icon: FileText },
  { to: '/playground', label: 'RAG Playground', shortLabel: 'Playground', icon: FlaskConical },
  { to: '/settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
] as const

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const isChatRoute = location.pathname.startsWith('/chat')

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-canvas text-ink">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          'hidden md:flex flex-col border-r border-line bg-surface transition-[width] duration-200 ease-out shrink-0',
          collapsed ? 'w-[72px]' : 'w-[244px]',
        )}
      >
        <div
          className={cn(
            'flex h-16 items-center border-b border-line px-4',
            collapsed ? 'justify-center' : 'justify-between',
          )}
        >
          <BrandLogo compact={collapsed} to="/" />
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-subtle hover:bg-surface-subtle hover:text-ink"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center pt-3">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-subtle hover:bg-surface-subtle hover:text-ink"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav aria-label="Primary navigation" className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                    collapsed && 'justify-center px-0',
                    isActive
                      ? 'bg-accent-soft text-accent'
                      : 'text-ink-muted hover:bg-surface-subtle hover:text-ink',
                  )
                }
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-line p-3 space-y-2">
          {!collapsed && (
            <div className="rounded-xl border border-violet-200/70 bg-lavender-soft/60 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-800">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Interactive Demo Mode</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-violet-700/90">
                Using illustrative demo data. No external LLM keys exposed.
              </p>
            </div>
          )}

          <NavLink
            to="/"
            title={collapsed ? 'Overview' : undefined}
            className={cn(
              'flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-ink-subtle hover:bg-surface-subtle hover:text-ink',
              collapsed && 'justify-center px-0',
            )}
          >
            <Home className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Back to Landing</span>}
          </NavLink>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Mobile Top Header (non-chat routes; ChatPage renders its own app-like header) */}
        {!isChatRoute && (
          <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-surface/90 px-4 backdrop-blur-md md:hidden pt-safe">
            <BrandLogo to="/" />
            <Badge variant="demo">Demo Mode</Badge>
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

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-surface/95 backdrop-blur-md md:hidden pb-safe"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[52px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium transition-colors',
                    isActive ? 'text-accent' : 'text-ink-subtle hover:text-ink',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'flex h-7 w-12 items-center justify-center rounded-full transition-colors',
                        isActive && 'bg-accent-soft',
                      )}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <span className="truncate">{item.shortLabel}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
