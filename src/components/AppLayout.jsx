import { Outlet } from 'react-router-dom'
import HeaderNav from './HeaderNav.jsx'

function AppLayout() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <HeaderNav />
      </header>
      <main className="page-content">
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout
