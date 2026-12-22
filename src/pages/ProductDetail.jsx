import { useEffect, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { products } from '../data/products'
import ShowroomProduct from '../components/ShowroomProduct'

/**
 * Standalone full-screen Swiss editorial product detail page (/product/:id).
 */
export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const product = useMemo(() => {
    return products.find((p) => p.id === id) || products[0]
  }, [id])

  useEffect(() => {
    window.__velaneLenis?.scrollTo(0, { immediate: true })
    window.scrollTo(0, 0)
  }, [product.id])

  return (
    <ShowroomProduct
      product={product}
      onSelectProduct={(next) => navigate(`/product/${next.id}`)}
      showTopNav
      enableKeyboardArrows
    />
  )
}
