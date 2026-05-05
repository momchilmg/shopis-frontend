import PlaceholderPage from './PlaceholderPage.jsx'

function NotFoundPage() {
  return (
    <PlaceholderPage
      title="Page Not Found"
      description="The requested route is not yet implemented."
      links={[{ to: '/products', label: 'Back to products' }]}
    />
  )
}

export default NotFoundPage
