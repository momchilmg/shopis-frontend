import ProductCard from './ProductCard.jsx'

function ProductGrid({ products }) {
  return (
    <section className="product-grid" aria-label="Product results">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </section>
  )
}

export default ProductGrid
