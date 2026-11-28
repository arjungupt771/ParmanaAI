import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import Sidebar from './Sidebar'
import Topbar from './Topbar'

function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="app-shell">
      {mobileMenuOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-[#171725]/30 backdrop-blur-xs lg:hidden"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <Sidebar
        mobileMenuOpen={mobileMenuOpen}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onNavigate={() => setMobileMenuOpen(false)}
      />

      <div className="app-main">
        <Topbar onMenuClick={() => setMobileMenuOpen(true)} />

        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppShell
