
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon, CallIcon, CheckmarkBadge01Icon, DashboardSquare01Icon, Door01Icon, Home01Icon, Layers01Icon, Location01Icon, RulerIcon, Tick02Icon, WhatsappIcon } from '@hugeicons/core-free-icons'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getSettings } from '@/lib/settings'
import { getPropertyById } from '@/lib/properties'
import { formatNaira, formatPrice, priceHeadline } from '@/lib/format'
import ContactForm from '@/components/ContactForm'
import { PropertyAlertForm } from '@/components/EmailCapture'
import MapWrapper from '@/components/MapWrapper'
import PropertyGallery from '@/components/PropertyGallery'

// Enable dynamic rendering (no static generation)
export const dynamic = 'force-dynamic'

interface PropertyPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PropertyPageProps): Promise<Metadata> {
  const { id } = await params
  const p = await getPropertyById(id)
  if (!p) return { title: 'Property not found' }
  const { amount, label } = priceHeadline(p)
  return {
    title: p.title,
    description: `${p.type === 'land' ? 'Land' : 'Homes'} in ${p.district}, Abuja. ${label} ${amount}. ${p.description.slice(0, 120)}`,
    openGraph: { images: p.images[0] ? [p.images[0]] : undefined },
  }
}


export default async function PropertyDetailPage({ params }: PropertyPageProps) {
  const { id } = await params
  const [property, settings] = await Promise.all([getPropertyById(id), getSettings()])
  if (!property) notFound()

  const phone = settings.whatsapp_number.replace(/\D/g, '')
  const waLink = `https://wa.me/${phone}?text=${encodeURIComponent(`Hi, I'm interested in ${property.title} (${property.district})`)}`
  const { amount, label } = priceHeadline(property)
  const options = property.variations || []
  const paragraphs = property.description.split(/\n+/).map(s => s.trim()).filter(Boolean)

  // Redesigned 2026-12-07 (the user: "these pages are an eyesore", with Mobbin references). The page paints its own
  // white ground (the site's body is brand blue, and this page used to show it behind dark text). After Zillow and
  // Airbnb on desktop: a photo mosaic, a stats row of big numbers, icon fact tiles, a compact sticky price card. After
  // Opendoor and Redfin on phones: price first, one primary action in a bottom bar.
  const stats: { value: string; unit: string }[] = []
  if (property.type === 'house') {
    if (property.bedrooms) stats.push({ value: String(property.bedrooms), unit: property.bedrooms > 1 ? 'beds' : 'bed' })
    if (property.bathrooms) stats.push({ value: String(property.bathrooms), unit: property.bathrooms > 1 ? 'baths' : 'bath' })
    if (property.bq) stats.push({ value: String(property.bq), unit: 'BQ' })
  }
  if (property.landSize) stats.push({ value: property.landSize.toLocaleString(), unit: 'sqm' })
  const open = options.filter(v => v.status !== 'sold')
  const unitsLeft = open.reduce((n, v) => n + (v.unitsAvailable && v.unitsAvailable > 0 ? v.unitsAvailable : 0), 0)
  const statusText = property.status === 'sold' ? 'Sold' : property.status === 'pending' ? 'Selling fast' : 'Available now'
  const tiles: { icon: typeof Home01Icon; label: string; value: string }[] = [
    { icon: property.type === 'land' ? Layers01Icon : Home01Icon, label: 'Type', value: property.type === 'land' ? 'Land' : 'House' },
    { icon: Location01Icon, label: 'District', value: property.district },
    { icon: CheckmarkBadge01Icon, label: 'Status', value: statusText },
    ...(options.length > 1 ? [{ icon: DashboardSquare01Icon, label: 'Options', value: `${options.length} to choose from` }] : []),
    ...(unitsLeft > 0 ? [{ icon: Door01Icon, label: 'Units left', value: String(unitsLeft) }] : []),
    ...(property.landSize ? [{ icon: RulerIcon, label: property.type === 'land' ? 'Plot size' : 'Land size', value: `${options.length > 1 ? 'From ' : ''}${property.landSize.toLocaleString()} sqm` }] : []),
  ]
  const h2 = 'text-xl sm:text-[22px] font-semibold tracking-tight text-ink'
  const press = 'transition-[transform,background-color,border-color] duration-150 ease-out active:scale-[0.97]'
  const priceBlock = (
    <>
      <p className="text-ink flex items-baseline gap-2">
        {label && <span className="text-sm text-neutral-500">{label}</span>}
        <span className="text-[32px] leading-none font-semibold tracking-tight tabular-nums">{amount}</span>
      </p>
      {property.price > 0 && <p className="text-sm text-neutral-500 mt-1.5 tabular-nums">{formatNaira(property.price)}</p>}
    </>
  )

  return (
    <div className="bg-white pt-16 lg:pt-20 pb-28 lg:pb-20">
      <nav aria-label="Breadcrumb" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 lg:py-4 text-sm flex items-center gap-2 text-neutral-500">
        <Link href="/properties" className="hover:text-ink inline-flex items-center gap-1 min-h-11 lg:min-h-0 transition-colors duration-150">
          <HugeiconsIcon icon={ArrowLeft01Icon} className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
          Properties
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={`/properties?district=${encodeURIComponent(property.district)}`} className="hover:text-ink transition-colors duration-150">{property.district}</Link>
      </nav>

      <PropertyGallery images={property.images} title={property.title} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 lg:pt-10 grid lg:grid-cols-[minmax(0,1fr)_380px] gap-10 lg:gap-16">
        <div className="min-w-0">
          {/* Title block */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 text-sm text-neutral-600">
              <span className={`w-2 h-2 rounded-full ${property.status === 'sold' ? 'bg-neutral-400' : property.status === 'pending' ? 'bg-amber-500' : 'bg-emerald-500'}`} aria-hidden="true" />
              {property.type === 'land' ? 'Land' : 'House'} for sale · {statusText}
            </span>
          </div>
          <h1 className="text-[28px] leading-[1.15] sm:text-4xl font-semibold tracking-tight text-ink text-balance">{property.title}</h1>
          <p className="mt-2.5 text-neutral-600 flex items-start gap-1.5 text-[15px]">
            <HugeiconsIcon icon={Location01Icon} className="w-4 h-4 mt-[3px] shrink-0" strokeWidth={1.7} aria-hidden="true" />
            {property.address}
          </p>

          {/* Price (phones: here; desktop: in the side card) */}
          <div className="lg:hidden mt-5">{priceBlock}</div>

          {/* The numbers, large (Zillow's stats row) */}
          {stats.length > 0 && (
            <dl className="mt-6 flex divide-x divide-neutral-200 border-y border-neutral-200 py-4" aria-label="Key facts">
              {stats.map(st => (
                <div key={st.unit} className="flex-1 first:pl-0 px-4 sm:px-6 sm:flex-none sm:min-w-[104px]">
                  <dd className="text-2xl sm:text-[28px] leading-none font-semibold tracking-tight text-ink tabular-nums">{st.value}</dd>
                  <dt className="mt-1.5 text-sm text-neutral-500">{st.unit}</dt>
                </div>
              ))}
            </dl>
          )}

          {/* Fact tiles */}
          <ul className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {tiles.map(t => (
              <li key={t.label} className="flex items-center gap-3 rounded-xl bg-neutral-50 px-3.5 py-3">
                <span className="w-9 h-9 shrink-0 grid place-items-center rounded-lg bg-white text-brand shadow-[0_0_0_1px_rgba(0,0,0,0.06)]">
                  <HugeiconsIcon icon={t.icon} className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-neutral-500">{t.label}</span>
                  <span className="block text-sm font-medium text-ink truncate">{t.value}</span>
                </span>
              </li>
            ))}
          </ul>

          {/* Options */}
          {options.length > 0 && (
            <section className="mt-12" aria-labelledby="options-h">
              <h2 id="options-h" className={h2}>{property.type === 'land' ? 'Plot sizes' : 'Available options'}</h2>
              <p className="mt-1 text-sm text-neutral-500">Tap an option to ask about it on WhatsApp.</p>
              <ul className="mt-4 grid gap-2.5">
                {options.map(v => {
                  const sold = v.status === 'sold'
                  const vFacts = [
                    v.bedrooms ? `${v.bedrooms} bed${v.bedrooms > 1 ? 's' : ''}` : '',
                    v.bathrooms ? `${v.bathrooms} bath${v.bathrooms > 1 ? 's' : ''}` : '',
                    v.bq ? `${v.bq} BQ` : '',
                    v.landSize ? `${v.landSize.toLocaleString()} sqm` : '',
                  ].filter(Boolean)
                  const ask = `https://wa.me/${phone}?text=${encodeURIComponent(`Hi, I'm interested in the ${v.name} at ${property.title} (${property.district})`)}`
                  const body = (
                    <>
                      <div className="min-w-0">
                        <p className={`font-medium ${sold ? 'text-neutral-400 line-through' : 'text-ink'}`}>{v.name}</p>
                        {vFacts.length > 0 && <p className="text-sm text-neutral-500 mt-0.5">{vFacts.join(' · ')}</p>}
                        <p className="mt-2 flex flex-wrap gap-1.5 empty:hidden">
                          {v.unitsAvailable !== undefined && v.unitsAvailable > 0 && !sold && <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-xs font-medium">{v.unitsAvailable} {v.unitsAvailable === 1 ? 'unit' : 'units'} left</span>}
                          {v.status === 'pending' && <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-xs font-medium">Selling fast</span>}
                        </p>
                      </div>
                      <div className="text-right shrink-0 flex items-center gap-3">
                        <div>
                          {sold ? <span className="text-sm text-neutral-500">Sold</span>
                            : v.price ? (<><p className="text-lg font-semibold text-ink tabular-nums">{formatPrice(v.price)}</p><p className="text-xs text-neutral-500 hidden sm:block tabular-nums">{formatNaira(v.price)}</p></>)
                            : <span className="text-sm text-neutral-500">Ask for price</span>}
                        </div>
                        {!sold && <HugeiconsIcon icon={ArrowRight01Icon} className="w-4 h-4 text-neutral-400 transition-transform duration-150 ease-out group-hover:translate-x-0.5" strokeWidth={1.8} aria-hidden="true" />}
                      </div>
                    </>
                  )
                  return (
                    <li key={v.id}>
                      {sold
                        ? <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5 flex items-center justify-between gap-4">{body}</div>
                        : <a href={ask} target="_blank" rel="noopener noreferrer" className="group rounded-xl border border-neutral-200 bg-white p-4 sm:p-5 flex items-center justify-between gap-4 transition-[border-color,box-shadow] duration-150 ease-out hover:border-neutral-300 hover:shadow-[0_2px_10px_rgba(0,0,0,0.05)]">{body}</a>}
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          <section className="mt-12" aria-labelledby="about-h">
            <h2 id="about-h" className={h2}>About this property</h2>
            <div className="mt-3 space-y-4 text-neutral-700 leading-relaxed text-[15px] sm:text-base max-w-[65ch]">
              {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </section>

          {property.features.length > 0 && (
            <section className="mt-12" aria-labelledby="features-h">
              <h2 id="features-h" className={h2}>Features</h2>
              <ul className="mt-4 grid sm:grid-cols-2 gap-x-6 gap-y-3">
                {property.features.map(f => (
                  <li key={f} className="flex items-center gap-3 text-ink">
                    <HugeiconsIcon icon={Tick02Icon} className="w-5 h-5 text-brand shrink-0" strokeWidth={1.7} aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-12" aria-labelledby="loc-h">
            <h2 id="loc-h" className={h2}>Location</h2>
            <p className="mt-1 text-sm text-neutral-500">{property.address}</p>
            <div className="mt-4 h-64 sm:h-80 rounded-2xl overflow-hidden border border-neutral-200 relative z-0">
              <MapWrapper properties={[property]} selectedProperty={property} interactive={false} />
            </div>
            <p className="mt-2.5 text-sm text-neutral-500">The pin shows the general area. Ask us for the exact location and directions for an inspection.</p>
          </section>

          {/* Enquiry form (phones) */}
          <section id="inspect" className="mt-12 lg:hidden scroll-mt-24 rounded-2xl bg-neutral-50 p-4 sm:p-6" aria-labelledby="enq-h">
            <h2 id="enq-h" className={h2}>Book an inspection</h2>
            <p className="text-sm text-neutral-500 mt-1 mb-5">Leave your details and we’ll call you back, usually the same day.</p>
            <ContactForm propertyId={property.id} propertyTitle={property.title} propertyType={property.type} propertyDistrict={property.district} propertyPrice={property.price} />
            {property.status === 'available' && <div className="mt-6 pt-6 border-t border-neutral-200"><PropertyAlertForm propertyId={property.id} propertyTitle={property.title} compact /></div>}
          </section>
        </div>

        {/* Desktop side card */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-2xl bg-white p-6 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_8px_28px_rgba(0,0,0,0.08)]">
            {priceBlock}
            {unitsLeft > 0 && <p className="mt-3 inline-flex px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-xs font-medium">{unitsLeft} {unitsLeft === 1 ? 'unit' : 'units'} left</p>}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <a href={waLink} target="_blank" rel="noopener noreferrer" className={`h-12 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1FAF54] hover:bg-[#1a9a4a] text-white font-medium ${press}`}>
                <HugeiconsIcon icon={WhatsappIcon} className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
                WhatsApp
              </a>
              <a href={`tel:+${phone}`} className={`h-12 inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-300 hover:border-neutral-400 hover:bg-neutral-50 text-ink font-medium ${press}`} aria-label={`Call ${settings.phone_number}`}>
                <HugeiconsIcon icon={CallIcon} className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
                Call
              </a>
            </div>
            <div className="mt-6 pt-6 border-t border-neutral-200">
              <p className="font-semibold text-ink">Book an inspection</p>
              <p className="text-sm text-neutral-500 mt-0.5 mb-4">We’ll call you back, usually the same day.</p>
              <ContactForm propertyId={property.id} propertyTitle={property.title} propertyType={property.type} propertyDistrict={property.district} propertyPrice={property.price} />
            </div>
            {property.status === 'available' && <div className="mt-5 pt-5 border-t border-neutral-200"><PropertyAlertForm propertyId={property.id} propertyTitle={property.title} compact /></div>}
          </div>
        </aside>
      </div>

      {/* Phone action bar (Opendoor's): price left, one primary action, WhatsApp and call beside it */}
      <div data-action-bar className="lg:hidden fixed bottom-0 inset-x-0 z-[1000] bg-white/95 backdrop-blur border-t border-neutral-200 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex items-center gap-2.5">
        <div className="min-w-0 flex-1">
          {label && <p className="text-xs text-neutral-500 leading-none">{label}</p>}
          <p className="text-lg font-semibold text-ink leading-tight truncate tabular-nums">{amount}</p>
        </div>
        <a href={`tel:+${phone}`} className={`w-12 h-12 shrink-0 grid place-items-center rounded-lg border border-neutral-300 text-ink ${press}`} aria-label={`Call ${settings.phone_number}`}>
          <HugeiconsIcon icon={CallIcon} className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
        </a>
        <a href={waLink} target="_blank" rel="noopener noreferrer" className={`w-12 h-12 shrink-0 grid place-items-center rounded-lg bg-[#1FAF54] text-white ${press}`} aria-label="Chat on WhatsApp">
          <HugeiconsIcon icon={WhatsappIcon} className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
        </a>
        <a href="#inspect" className={`h-12 px-4 shrink-0 inline-flex items-center rounded-lg bg-brand text-white font-medium ${press}`}>Book inspection</a>
      </div>
    </div>
  )
}
