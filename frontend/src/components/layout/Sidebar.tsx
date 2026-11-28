import {
  BarChart3,
  BookOpen,
  BrainCircuit,
  ChevronsLeft,
  ChevronsRight,
  FileCheck2,
  FlaskConical,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

interface SidebarProps {
  mobileMenuOpen: boolean
  collapsed: boolean
  onToggleCollapse: () => void
  onNavigate: () => void
}

const navigation = [
  {
    label: 'WORKSPACE',
    items: [{ name: 'Overview', path: '/', icon: LayoutDashboard }],
  },
  {
    label: 'INTELLIGENCE',
    items: [
      { name: 'Claims', path: '/claims', icon: FileCheck2 },
      { name: 'Evidence', path: '/evidence', icon: BookOpen },
      { name: 'Numerical Analysis', path: '/numerical', icon: FlaskConical },
    ],
  },
  {
    label: 'QUALITY',
    items: [{ name: 'Evaluation', path: '/evaluation', icon: BarChart3 }],
  },
]

function Sidebar({
  mobileMenuOpen,
  collapsed,
  onToggleCollapse,
  onNavigate,
}: SidebarProps) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#E9E7F1] bg-[#FFFFFF] transition-all duration-200 lg:sticky lg:top-0 lg:h-screen ${
        collapsed ? 'lg:w-[72px]' : 'lg:w-[244px]'
      } w-[244px] ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      {/* Brand Identity */}
      <div className="flex h-16 items-center justify-between border-b border-[#E9E7F1] px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6845F5] to-[#315BFA] text-white shadow-[0_6px_16px_rgba(104,69,245,0.28)]">
            <BrainCircuit size={18} />
          </div>

          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="font-display text-[15px] font-extrabold tracking-tight text-[#171725]">
                ParmanaAI
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#6845F5]">
                Evidence Intel
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden h-7 w-7 items-center justify-center rounded-lg text-[#707085] hover:bg-[#F0EDFF] hover:text-[#6845F5] lg:inline-flex"
        >
          {collapsed ? <ChevronsRight size={15} /> : <ChevronsLeft size={15} />}
        </button>

        <button
          type="button"
          onClick={onNavigate}
          aria-label="Close menu"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#707085] hover:bg-[#F7F7FC] lg:hidden"
        >
          <X size={16} />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {navigation.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <div className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#707085]">
                {group.label}
              </div>
            )}

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={onNavigate}
                    title={collapsed ? item.name : undefined}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all ${
                        collapsed ? 'justify-center' : ''
                      } ${
                        isActive
                          ? 'bg-[#F0EDFF] text-[#6845F5] shadow-[inset_3px_0_0_0_#6845F5]'
                          : 'text-[#707085] hover:bg-[#F7F7FC] hover:text-[#171725]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          size={17}
                          strokeWidth={2}
                          className={
                            isActive
                              ? 'shrink-0 text-[#6845F5]'
                              : 'shrink-0 text-[#707085] group-hover:text-[#171725]'
                          }
                        />
                        {!collapsed && <span className="truncate">{item.name}</span>}
                      </>
                    )}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom: Safety Notice, Settings & Workspace */}
      <div className="space-y-2.5 border-t border-[#E9E7F1] bg-[#F7F7FC]/60 p-3">
        {!collapsed && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#DFD8FF] bg-[#F0EDFF]/70 p-2.5">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#6845F5]" />
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-[#171725]">
                Research Assistant
              </div>
              <div className="text-[10px] leading-tight text-[#707085]">
                Not a clinical diagnostic tool
              </div>
            </div>
          </div>
        )}

        <NavLink
          to="/settings"
          onClick={onNavigate}
          title={collapsed ? 'Settings' : undefined}
          className={({ isActive }) =>
            `group flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-semibold transition-all ${
              collapsed ? 'justify-center' : ''
            } ${
              isActive
                ? 'bg-[#F0EDFF] text-[#6845F5] shadow-[inset_3px_0_0_0_#6845F5]'
                : 'text-[#707085] hover:bg-[#FFFFFF] hover:text-[#171725]'
            }`
          }
        >
          <Settings size={17} strokeWidth={2} className="shrink-0" />
          {!collapsed && <span>Settings</span>}
        </NavLink>

        <div
          className={`flex items-center gap-2.5 rounded-xl px-2 py-1.5 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#315BFA] to-[#6845F5] text-xs font-bold text-white">
            P
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-[#171725]">
                Research Workspace
              </div>
              <div className="truncate text-[10px] font-medium text-[#707085]">
                ParmanaAI v2.0
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
