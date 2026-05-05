import { NavLink } from 'react-router-dom'
import { useCart } from '../cart/useCart.js'
import ManagementNav from './ManagementNav.jsx'
import { getNavClass } from '../common/navigation.js'

function HeaderNav() {
  const { itemCount } = useCart()

  return (
    <div className="header-inner">
      <NavLink to="/" className="brand-link" end>
        Shop
      </NavLink>
      <nav className="primary-nav" aria-label="Primary navigation">
        <NavLink to="/products" className={getNavClass}>
          Products
        </NavLink>
        <NavLink to="/orders/lookup" className={getNavClass}>
          Order Lookup
        </NavLink>
        <NavLink to="/cart" className={getNavClass}>
          Cart ({itemCount})
        </NavLink>
      </nav>
      <ManagementNav />
    </div>
  )
}

export default HeaderNav
