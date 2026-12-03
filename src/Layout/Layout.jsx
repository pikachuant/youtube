import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import { Outlet } from 'react-router-dom'

function Layout() {
  // Default: minimized. Remembers user's choice across refreshes via localStorage.
  const [sidebarOpen, setopenSidebar] = useState(() => {
    if (window.matchMedia('(max-width: 768px)').matches) return false
    const saved = localStorage.getItem('sidebarOpen')
    return saved === 'true'
  })

  useEffect(() => {
    if (!sidebarOpen) return
    const media = window.matchMedia('(max-width: 768px)')
    const syncScroll = () => document.body.classList.toggle('navigation-open', media.matches)
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setopenSidebar(false)
        document.querySelector('.navbar-hamburger')?.focus()
      }
    }
    syncScroll()
    media.addEventListener('change', syncScroll)
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.classList.remove('navigation-open')
      media.removeEventListener('change', syncScroll)
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [sidebarOpen])

  const toggleSidebar = () => {
    const next = !sidebarOpen
    setopenSidebar(next)
    if (!window.matchMedia('(max-width: 768px)').matches) {
      localStorage.setItem('sidebarOpen', JSON.stringify(next))
    }
  }

  return (
    <>
      <Navbar
        sidebarOpen={sidebarOpen}
        setopenSidebar={toggleSidebar}
      />

      {sidebarOpen && <button className="sidebar-overlay" aria-label="Close navigation" onClick={() => setopenSidebar(false)} />}
      <Sidebar sidebarOpen={sidebarOpen} onNavigate={() => {
        if (window.matchMedia('(max-width: 768px)').matches) setopenSidebar(false)
      }} />

      <main className={`layout-main ${sidebarOpen ? 'layout-main--open' : 'layout-main--mini'}`}>
        <Outlet />
      </main>
    </>
  )
}

export default Layout
