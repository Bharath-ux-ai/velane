import { useState } from 'react'
import { products } from '../data/products'
import ShowroomProduct from '../components/ShowroomProduct'

/**
 * Homepage Act IV showroom experience rendering the OVERT-inspired warm-white
 * multi-image gallery, clothing rail backdrop, S–XL selector, ADD TO BAG, and lime ticker.
 */
export default function ProductExperience() {
  const [selectedId, setSelectedId] = useState(products[0]?.id || 'blazer')
  const activeProduct = products.find((p) => p.id === selectedId) || products[0]

  return (
    <section id="product-experience" aria-label="Showroom product experience">
      <ShowroomProduct
        product={activeProduct}
        onSelectProduct={(next) => setSelectedId(next.id)}
        showTopNav={false}
        showFullPageLink
      />
    </section>
  )
}
