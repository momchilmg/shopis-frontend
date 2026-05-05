import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState.jsx'

function PlaceholderPage({ title, description, links = [] }) {
  return (
    <section className="placeholder-page" aria-labelledby="page-title">
      <p className="eyebrow">Route placeholder</p>
      <h1 id="page-title">{title}</h1>
      <p className="page-description">{description}</p>
      {links.length > 0 && (
        <EmptyState title="Feature work pending" message="This route is ready for the matching future page.">
          <nav className="page-actions" aria-label={`${title} page links`}>
            {links.map((link) => (
              <Link key={link.to} to={link.to} className="button-link">
                {link.label}
              </Link>
            ))}
          </nav>
        </EmptyState>
      )}
    </section>
  )
}

export default PlaceholderPage
