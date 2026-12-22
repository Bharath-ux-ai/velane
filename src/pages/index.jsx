import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Search } from 'lucide-react'
import Hero from '../sections/Hero'
import ManifestoExpand from '../sections/ManifestoExpand'
import HorizontalLookbook from '../sections/HorizontalLookbook'
import ProductExperience from '../sections/ProductExperience'
import ArchiveIndex from '../sections/ArchiveIndex'
import Collections from '../sections/Collections'
import Products from '../sections/Products'
import { Campaign, Story } from '../sections/Editorial'
import { collections, products } from '../data/products'

gsap.registerPlugin(ScrollTrigger)

const INFO_COPY = {
  care: {
    eyebrow: 'Garment Preservation',
    title: 'Customer Care',
    lead: 'Natural fibers breathe, recover, and last decades when cared for with gentle restraint.',
    sections: [
      ['Virgin Wool & Tailoring', 'Brush lightly along the grain with soft horsehair after wear and allow 24 hours of cedar-hanger rest between outings. Steam sparingly; dry-clean only once per season.'],
      ['Mongolian Cashmere', 'Fold flat rather than hanging. Hand-wash cool in pH-neutral lanolin soap, press excess water in linen towels, and dry away from direct heat.'],
      ['Atelier Alterations', 'Complimentary sleeve and hem tailoring is offered at our Paris flagship on Rue de Castiglione within six months of acquisition.'],
    ],
  },
  contact: {
    eyebrow: 'Paris Flagship · Private Appointments',
    title: 'Contact',
    lead: 'Visit our salon or arrange a private fitting with an atelier specialist.',
    sections: [
      ['Paris Salon', '14 Rue de Castiglione, 75001 Paris. Open Monday through Saturday, 10:30 – 19:00 CET.'],
      ['Client Concierge', 'Private client inquiries and sizing consultations: concierge@velane-maison.example · +33 1 42 68 00 00.'],
      ['Press & Archive', 'Editorial pulls and showroom appointments: press@velane-maison.example.'],
    ],
  },
  privacy: {
    eyebrow: 'Legal & Governance',
    title: 'Privacy Policy',
    lead: 'Your digital visit is handled with minimal data collection and strict respect for personal discretion.',
    sections: [
      ['Local Session Storage', 'Shopping bag and wishlist selections are stored locally in your browser so your curation persists across page transitions without external tracking.'],
      ['Newsletter Dispatches', 'The newsletter input on this flagship operates in preview mode; no addresses are transmitted or stored on external servers.'],
    ],
  },
  terms: {
    eyebrow: 'House Conditions',
    title: 'Terms of Service',
    lead: 'Conditions governing digital previews, garment editions, and client orders.',
    sections: [
      ['Digital Flagship Preview', 'All garments, imagery, and interactive studies presented here form VÉLANE’s seasonal digital lookbook experience.'],
      ['Edition Availability', 'Pieces are crafted in numbered small runs across our European workshops. Pricing is displayed in EUR inclusive of regional taxes.'],
    ],
  },
}

/**
 * Experimental six-act luxury fashion film homepage seamlessly integrating
 * interactive silk distortion, expanding cinema, horizontal spreads, and lookbook index.
 */
export function Home({ ready }) {
  useEffect(() => {
    if (!ready) return
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(raf)
  }, [ready])

  return (
    <>
      <Hero ready={ready} />
      <ManifestoExpand />
      <HorizontalLookbook />
      <ProductExperience />
      <ArchiveIndex />
      <Story />
    </>
  )
}

/**
 * Dedicated filterable editorial boutique across gender, chapter, search, and price order.
 */
export function Shop() {
  const { gender } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('featured')

  const activeCategory = searchParams.get('c') || ''

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = products.filter(
      (p) =>
        (!gender || p.gender === gender) &&
        (!activeCategory || p.category === activeCategory) &&
        (!q ||
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q))
    )

    if (sort === 'asc') return [...list].sort((a, b) => a.price - b.price)
    if (sort === 'desc') return [...list].sort((a, b) => b.price - a.price)
    return list
  }, [gender, activeCategory, query, sort])

  const heading = activeCategory || (gender ? `${gender[0].toUpperCase()}${gender.slice(1)}` : 'Collections')

  const setCategory = (cat) => {
    const next = new URLSearchParams(searchParams)
    if (cat) next.set('c', cat)
    else next.delete('c')
    setSearchParams(next)
  }

  return (
    <div>
      <section className="bg-ink text-ivory pt-32 pb-14 px-5 md:px-10 border-b border-ivory/10">
        <p className="eyebrow text-gold mb-3">Autumn / Winter Archive</p>
        <h1 className="display">{heading}</h1>

        <div className="mt-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            {[
              ['All', '/shop'],
              ['Women', '/shop/women'],
              ['Men', '/shop/men'],
            ].map(([label, to]) => {
              const selected = (!gender && to === '/shop') || gender === label.toLowerCase()
              return (
                <Link
                  key={to}
                  to={activeCategory ? `${to}?c=${encodeURIComponent(activeCategory)}` : to}
                  className={`text-[11px] uppercase tracking-[0.22em] pb-1.5 border-b transition-colors ${
                    selected
                      ? 'border-gold text-gold-soft'
                      : 'border-transparent text-ivory/65 hover:text-ivory'
                  }`}
                >
                  {label}
                </Link>
              )
            })}

            <span className="hidden sm:inline-block w-px h-4 bg-ivory/15" />

            <button
              type="button"
              onClick={() => setCategory('')}
              className={`text-[11px] uppercase tracking-[0.22em] pb-1.5 border-b transition-colors ${
                !activeCategory
                  ? 'border-ivory text-ivory'
                  : 'border-transparent text-ivory/55 hover:text-ivory'
              }`}
            >
              All chapters
            </button>

            {collections.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setCategory(c.name)}
                className={`text-[11px] uppercase tracking-[0.22em] pb-1.5 border-b transition-colors ${
                  activeCategory === c.name
                    ? 'border-ivory text-ivory'
                    : 'border-transparent text-ivory/55 hover:text-ivory'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-5">
            <label className="relative flex items-center border-b border-ivory/30 focus-within:border-gold pb-2 w-full sm:w-64">
              <Search size={15} className="text-gold mr-2.5 shrink-0" />
              <input
                type="search"
                aria-label="Search garments"
                placeholder="Search garments..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-transparent text-sm placeholder:text-ivory/40 focus:outline-none"
              />
            </label>

            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-transparent border-b border-ivory/30 text-ivory text-[11px] uppercase tracking-[0.18em] py-2 pr-2 focus:outline-none focus:border-gold"
            >
              <option value="featured" className="bg-ink">Featured</option>
              <option value="asc" className="bg-ink">Price: Low to High</option>
              <option value="desc" className="bg-ink">Price: High to Low</option>
            </select>
          </div>
        </div>
      </section>

      <Products
        items={filtered}
        title={`${filtered.length} ${filtered.length === 1 ? 'Piece' : 'Pieces'}`}
        eyebrow="Curated Selection"
        showExploreLink={false}
      />
    </div>
  )
}

/**
 * Full-page brand story and campaign presentation.
 */
export function StoryPage() {
  return (
    <div className="pt-16">
      <Story showLink={false} />
      <Campaign />
      <Collections />
    </div>
  )
}

/**
 * Luxury editorial information pages for customer care, contact, privacy, and terms.
 */
export function Info() {
  const { page } = useParams()
  const doc = INFO_COPY[page] || {
    eyebrow: 'VÉLANE House',
    title: page || 'Information',
    lead: 'House index & client guidance.',
    sections: [['Client Desk', 'Please contact our Paris flagship or explore our seasonal archive.']],
  }

  return (
    <article className="bg-ink text-ivory pt-36 pb-28 px-5 md:px-10 min-h-[75svh]">
      <div className="max-w-4xl mx-auto">
        <p className="eyebrow text-gold mb-4">{doc.eyebrow}</p>
        <h1 className="display capitalize">{doc.title}</h1>
        <p className="font-serif text-2xl md:text-3xl text-ivory/85 mt-8 leading-snug">
          {doc.lead}
        </p>

        <div className="mt-14 border-t border-ivory/15 divide-y divide-ivory/15">
          {doc.sections.map(([title, copy]) => (
            <section key={title} className="py-8 grid md:grid-cols-12 gap-4">
              <h2 className="md:col-span-4 eyebrow text-gold-soft">{title}</h2>
              <p className="md:col-span-8 text-sm md:text-base leading-relaxed text-ivory/75">
                {copy}
              </p>
            </section>
          ))}
        </div>

        <Link to="/shop" className="link text-ivory mt-10">
          Return to collections
        </Link>
      </div>
    </article>
  )
}
