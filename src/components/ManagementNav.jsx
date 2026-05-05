import { NavLink } from 'react-router-dom'
import { getNavClass } from '../common/navigation.js'

function ManagementNav() {
  return (
    <nav className="management-nav" aria-label="Management navigation">
      <span className="nav-section-label">Management</span>
      <NavLink to="/management/categories" className={getNavClass}>
        Categories
      </NavLink>
      <NavLink to="/management/products" className={getNavClass}>
        Products
      </NavLink>
    </nav>
  )
}

export default ManagementNav
