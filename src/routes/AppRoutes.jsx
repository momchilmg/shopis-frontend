import { Route, Routes } from 'react-router-dom'
import AppLayout from '../components/AppLayout.jsx'
import CartPage from '../pages/CartPage.jsx'
import CategoryManagementPage from '../pages/CategoryManagementPage.jsx'
import CategoryProductsPage from '../pages/CategoryProductsPage.jsx'
import CheckoutPage from '../pages/CheckoutPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import OrderConfirmationPage from '../pages/OrderConfirmationPage.jsx'
import OrderLookupPage from '../pages/OrderLookupPage.jsx'
import ProductDetailsPage from '../pages/ProductDetailsPage.jsx'
import ProductManagementPage from '../pages/ProductManagementPage.jsx'
import ProductsPage from '../pages/ProductsPage.jsx'

function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<ProductsPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="categories/:categoryId" element={<CategoryProductsPage />} />
        <Route path="products/:productId" element={<ProductDetailsPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="order-confirmation" element={<OrderConfirmationPage />} />
        <Route path="orders/lookup" element={<OrderLookupPage />} />
        <Route path="management/categories" element={<CategoryManagementPage />} />
        <Route path="management/products" element={<ProductManagementPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default AppRoutes
