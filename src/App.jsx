import { useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import useSmooth from './animations/useSmooth'
import { useShop } from './context/Shop'
import Preloader from './components/Preloader'
import ScrollProgress from './components/ScrollProgress'
import Nav from './components/Nav'
import Panel from './components/Panel'
import Footer from './sections/Footer'
import { Home, Info, Shop, StoryPage } from './pages'
import ProductDetail from './pages/ProductDetail'

export default function App() {
  const [ready, setReady] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { panel } = useShop()
  const { pathname } = useLocation()

  const isProductPage = pathname.startsWith('/product/')

  useSmooth(Boolean(panel) || menuOpen)

  return (
    <>
      <AnimatePresence>
        {!ready && <Preloader done={() => setReady(true)} />}
      </AnimatePresence>

      {!isProductPage && <ScrollProgress />}
      {!isProductPage && <Nav onMenuChange={setMenuOpen} />}
      <Panel />

      <main>
        <Routes>
          <Route path="/" element={<Home ready={ready} />} />
          <Route path="/shop/:gender?" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/story" element={<StoryPage />} />
          <Route path="/info/:page" element={<Info />} />
          <Route path="*" element={<Home ready={ready} />} />
        </Routes>
      </main>

      {!isProductPage && <Footer />}
    </>
  )
}
