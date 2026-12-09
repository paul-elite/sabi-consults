import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, CheckmarkCircle02Icon } from '@hugeicons/core-free-icons'
import Eyebrow from '@/components/Eyebrow'
import { NewsletterForm } from '@/components/EmailCapture'
import { DISTRICTS } from '@/lib/districts'
import { filterProperties } from '@/lib/properties'
import { priceHeadline, propertyCardName } from '@/lib/format'

export const metadata: Metadata = {
  title: 'Property updates by email',
  description: 'Get new homes and land in Abuja that match what you’re looking for, straight to your inbox.',
}

// The sample issue shows what is on the books right now, so it changes with the listings
export const dynamic = 'force-dynamic'

const POINTS = [
  ['Only what matches', 'Listings filtered by the areas, type and budget you choose.'],
  ['You set the pace', 'Instant alerts, a weekly summary, or important updates only.'],
  ['Leave any time', 'Every email has a link to change your choices or unsubscribe.'],
]

/* Redesigned 2026-12-09 in the look of the listing flyers: deep blue ground, the form on a white card beside the
   pitch, then a preview of an issue built from the listings that are actually available. */
export default async function NewsletterPage() {
  const districts = DISTRICTS.map(d => d.name).sort()
  const listings = (await filterProperties({}).catch(() => [])).filter(p => p.images?.length).slice(0, 3)

  return (
    <div className="pt-16 lg:pt-20">
      <section className="relative overflow-hidden bg-[linear-gradient(160deg,#0D2543_0%,#0B3A8F_55%,var(--color-brand)_100%)] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-white/5" />
        <div className="relative max-w-6xl mx-auto px-6 lg:px-8 py-14 md:py-20 grid lg:grid-cols-[1fr_minmax(0,520px)] gap-10 lg:gap-14 items-start">
          <div className="lg:pt-6">
            <Eyebrow icon="mail" tone="light" className="mb-5">Newsletter</Eyebrow>
            <h1 className="text-4xl md:text-5xl font-semibold leading-[1.1] mb-5 text-balance">
              Hear about new homes and plots in Abuja <span className="text-[#FFC829]">first</span>
            </h1>
            <p className="text-lg text-white/80 leading-relaxed max-w-[52ch]">
              Tell us what you’re looking for and we’ll email you when a matching home or plot comes up,
              along with occasional guides on buying, documentation and investing. Nothing else.
            </p>
            <ul className="mt-8 space-y-4 max-w-[52ch]">
              {POINTS.map(([title, body]) => (
                <li key={title} className="flex gap-3">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="w-6 h-6 shrink-0 text-[#FFC829]" strokeWidth={1.8} aria-hidden="true" />
                  <p className="text-white/75"><span className="font-medium text-white">{title}.</span> {body}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-white text-ink p-6 sm:p-8 shadow-[0_24px_60px_-20px_rgba(5,20,60,0.55)]">
            <h2 className="text-xl font-semibold mb-1">Get property updates</h2>
            <p className="text-sm text-neutral-500 mb-6">Takes a minute. Only your email is required.</p>
            <NewsletterForm districts={districts} />
          </div>
        </div>
      </section>

      {listings.length > 0 && (
        <section className="py-16 md:py-20 bg-neutral-50">
          <div className="max-w-6xl mx-auto px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <Eyebrow icon="home" className="mb-3">What lands in your inbox</Eyebrow>
                <h2 className="text-2xl md:text-3xl font-semibold text-ink">On our books right now</h2>
              </div>
              <Link href="/properties" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
                See all listings <HugeiconsIcon icon={ArrowRight01Icon} className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {listings.map(p => {
                const { amount, label } = priceHeadline(p)
                return (
                  <Link key={p.id} href={`/properties/${p.id}`} className="group block rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow duration-200 ease">
                    <div className="relative aspect-[4/3] bg-neutral-100 overflow-hidden">
                      <Image src={p.images[0]} alt="" fill sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]" />
                      <span className="absolute left-3 top-3 rounded-md bg-[#0D2543]/85 px-2.5 py-1 text-xs font-medium uppercase tracking-wider text-white">{p.district}</span>
                    </div>
                    <div className="p-5">
                      <p className="font-medium text-ink">{propertyCardName(p) || p.title}</p>
                      <p className="mt-1 text-sm text-neutral-500 tabular-nums">{label && <span>{label} </span>}<span className="font-semibold text-ink">{amount}</span></p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      <section className="py-10 bg-white">
        <p className="max-w-6xl mx-auto px-6 lg:px-8 text-sm text-neutral-500">
          Looking for something specific right now? <Link href="/contact" className="text-brand underline">Talk to a consultant</Link>.
        </p>
      </section>
    </div>
  )
}
