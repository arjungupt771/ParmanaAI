import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Activity,
  Bell,
  Command,
  Menu,
  Search,
  Settings,
  User,
} from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

import { checkApiHealth, fetchAlerts } from '../../services/api'
import Modal from '../ui/Modal'

interface TopbarProps {
  onMenuClick: () => void
}

const pageNames: Record<string, string> = {
  '/': 'Overview',
  '/claims': 'Claims',
  '/evidence': 'Evidence',
  '/numerical': 'Numerical Analysis',
  '/evaluation': 'Evaluation',
  '/settings': 'Settings',
}

const quickRoutes = [
  { label: 'Overview & Research Workspace', path: '/', hint: 'Investigate claims & view recent activity' },
  { label: 'Claim Explorer', path: '/claims', hint: 'Inspect NLI & verification verdicts' },
  { label: 'Evidence Explorer', path: '/evidence', hint: 'Browse retrieved literature & provenance' },
  { label: 'Numerical Analysis', path: '/numerical', hint: 'Unit normalization & statistical consistency' },
  { label: 'Evaluation Center', path: '/evaluation', hint: 'Ablation benchmarks & system metrics' },
  { label: 'Settings', path: '/settings', hint: 'Backend connection & ingestion' },
]

function Topbar({ onMenuClick }: TopbarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const [commandOpen, setCommandOpen] = useState(false)
  const [commandQuery, setCommandQuery] = useState('')
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const currentPage = pageNames[location.pathname] ?? 'Overview'

  const healthQuery = useQuery({
    queryKey: ['topbar-health'],
    queryFn: checkApiHealth,
    refetchInterval: 60_000,
  })

  const alertsQuery = useQuery({
    queryKey: ['topbar-alerts'],
    queryFn: fetchAlerts,
    enabled: alertsOpen,
  })

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen((prev) => !prev)
      }
    }

    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  const filteredRoutes = quickRoutes.filter(
    (route) =>
      route.label.toLowerCase().includes(commandQuery.toLowerCase()) ||
      route.hint.toLowerCase().includes(commandQuery.toLowerCase()),
  )

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E9E7F1] bg-[#FFFFFF]/90 px-4 backdrop-blur-md sm:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] text-[#171725] hover:bg-[#F0EDFF] hover:text-[#6845F5] lg:hidden"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
          >
            <Menu size={18} />
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[#707085]">ParmanaAI</span>
            <span className="text-[#D4D0E5]">/</span>
            <span className="rounded-md bg-[#F0EDFF] px-2 py-0.5 font-bold text-[#6845F5]">
              {currentPage}
            </span>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Search workspace"
            className="flex h-9 items-center gap-2.5 rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3 text-xs font-medium text-[#707085] transition-colors hover:border-[#6845F5]/40 hover:bg-[#FFFFFF] hover:text-[#171725]"
          >
            <Search size={14} className="text-[#6845F5]" />
            <span className="hidden sm:inline">Search workspace...</span>
            <kbd className="hidden items-center gap-0.5 rounded-md border border-[#E9E7F1] bg-[#FFFFFF] px-1.5 py-0.5 text-[10px] font-bold text-[#707085] sm:inline-flex">
              <Command size={10} />K
            </kbd>
          </button>

          <div
            title={
              healthQuery.data === true
                ? 'Backend API connected'
                : healthQuery.data === false
                  ? 'Backend API unreachable'
                  : 'Checking backend status'
            }
            className="hidden items-center gap-1.5 rounded-full border border-[#E9E7F1] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-semibold text-[#171725] md:flex"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                healthQuery.data === true
                  ? 'bg-[#43CFA4]'
                  : healthQuery.data === false
                    ? 'bg-[#FF625E]'
                    : 'bg-[#FF9B42]'
              }`}
            />
            <span>
              {healthQuery.data === true
                ? 'API Online'
                : healthQuery.data === false
                  ? 'API Offline'
                  : 'Checking'}
            </span>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setAlertsOpen((prev) => !prev)
                setProfileOpen(false)
              }}
              aria-label="Notifications"
              title="System alerts"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9E7F1] bg-[#FFFFFF] text-[#707085] hover:border-[#6845F5]/40 hover:text-[#6845F5]"
            >
              <Bell size={16} />
            </button>

            {alertsOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#E9E7F1] bg-[#FFFFFF] p-3.5 shadow-[0_16px_40px_rgba(23,23,37,0.12)]">
                <div className="mb-2.5 flex items-center justify-between border-b border-[#E9E7F1] pb-2">
                  <span className="text-xs font-bold text-[#171725]">
                    System Alerts
                  </span>
                  <Activity size={14} className="text-[#6845F5]" />
                </div>
                {alertsQuery.isLoading ? (
                  <p className="text-xs text-[#707085]">Checking alerts...</p>
                ) : alertsQuery.isError ? (
                  <p className="text-xs text-[#FF625E]">
                    Could not load alerts from backend.
                  </p>
                ) : alertsQuery.data?.active_alerts?.length ? (
                  <ul className="space-y-2">
                    {alertsQuery.data.active_alerts.map((alert, idx) => (
                      <li
                        key={idx}
                        className="rounded-xl border border-[#FFE1C2] bg-[#FFF5EA] p-2.5 text-xs"
                      >
                        <div className="font-bold text-[#C86A14]">
                          {alert.rule || 'System Alert'}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#171725]">
                          {alert.message || 'Threshold triggered.'}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#707085]">
                    No active SLO or verification alerts.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev)
                setAlertsOpen(false)
              }}
              aria-label="User profile menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6845F5] to-[#315BFA] text-xs font-bold text-white shadow-[0_4px_12px_rgba(104,69,245,0.24)] hover:opacity-95"
            >
              P
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E9E7F1] bg-[#FFFFFF] p-2 shadow-[0_16px_40px_rgba(23,23,37,0.12)]">
                <div className="border-b border-[#E9E7F1] px-3 py-2.5">
                  <div className="text-xs font-bold text-[#171725]">
                    Research Workspace
                  </div>
                  <div className="text-[11px] text-[#707085]">
                    ParmanaAI Evidence Platform
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    navigate('/')
                  }}
                  className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#707085] hover:bg-[#F0EDFF] hover:text-[#6845F5]"
                >
                  <User size={13} />
                  Overview Workspace
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    navigate('/settings')
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#707085] hover:bg-[#F0EDFF] hover:text-[#6845F5]"
                >
                  <Settings size={13} />
                  Workspace Settings
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <Modal
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        title="Quick Navigation"
        subtitle="Jump to any ParmanaAI intelligence module"
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-3">
          <input
            type="text"
            autoFocus
            value={commandQuery}
            onChange={(e) => setCommandQuery(e.target.value)}
            placeholder="Filter destinations..."
            className="h-10 w-full rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3.5 text-xs text-[#171725] placeholder-[#707085] focus:border-[#6845F5] focus:bg-[#FFFFFF] focus:outline-none"
          />

          <div className="space-y-1">
            {filteredRoutes.map((route) => (
              <button
                key={route.path}
                type="button"
                onClick={() => {
                  setCommandOpen(false)
                  setCommandQuery('')
                  navigate(route.path)
                  if (route.path === '/') {
                    window.setTimeout(() => {
                      document.getElementById('workspace-question')?.focus()
                    }, 80)
                  }
                }}
                className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-colors hover:bg-[#F0EDFF]"
              >
                <div>
                  <div className="text-xs font-bold text-[#171725]">
                    {route.label}
                  </div>
                  <div className="text-[11px] text-[#707085]">{route.hint}</div>
                </div>
                <span className="text-xs font-bold text-[#6845F5]">Go →</span>
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </>
  )
}

export default Topbar
