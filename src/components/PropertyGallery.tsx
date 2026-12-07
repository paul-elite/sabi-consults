'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, ArrowLeft01Icon, ArrowRight01Icon, GridViewIcon } from '@hugeicons/core-free-icons'

import { useRef, useState } from 'react'
import Image from 'next/image'

/** Swipeable on phones (scroll-snap), a photo mosaic on desktop (after Zillow and Airbnb, via Mobbin, 2026-12-07),
    full-screen viewer on tap. */
export default function PropertyGallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0)
  const [viewer, setViewer] = useState<number | null>(null)
  const track = useRef<HTMLDivElement>(null)

  const onScroll = () => {
    const el = track.current
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }

  if (images.length === 0) {
    return (
      <div className="max-w-7xl mx-auto lg:px-8"><div className="lg:rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[21/9] bg-neutral-100 grid place-items-center text-neutral-400 text-sm">
        Photos coming soon
      </div></div>
    )
  }

  return (
    <>
      {/* Phones and tablets: swipe, edge to edge, with dots */}
      <div className="relative lg:hidden">
        <div ref={track} onScroll={onScroll} className="flex overflow-x-auto snap-x snap-mandatory scrollbar-none aspect-[4/3] sm:aspect-[16/9] bg-neutral-100">
          {images.map((src, i) => (
            <button key={src + i} type="button" onClick={() => setViewer(i)} className="relative shrink-0 w-full h-full snap-center" aria-label={`Open photo ${i + 1} of ${images.length}`}>
              <Image src={src} alt={i === 0 ? title : ''} fill priority={i === 0} className="object-cover text-transparent" sizes="100vw" />
            </button>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5 pointer-events-none" aria-hidden="true">
              {images.slice(0, 8).map((src, i) => <span key={src + i} className={`h-1.5 rounded-full bg-white shadow-sm transition-[width,opacity] duration-200 ease-out ${i === index ? 'w-4 opacity-100' : 'w-1.5 opacity-60'}`} />)}
            </div>
            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/55 text-white text-xs font-medium tabular-nums">{index + 1} / {images.length}</span>
          </>
        )}
      </div>

      {/* Desktop: one mosaic with rounded outer corners; the first photo leads, up to four more beside it */}
      <div className="hidden lg:block max-w-7xl mx-auto px-8">
        <div className={`relative grid gap-2 h-[460px] rounded-2xl overflow-hidden ${images.length === 1 ? 'grid-cols-1' : images.length === 2 ? 'grid-cols-3' : 'grid-cols-4 grid-rows-2'}`}>
          {images.slice(0, 5).map((src, i) => {
            const n = Math.min(images.length, 5)
            const span = n === 1 ? '' : n === 2 ? (i === 0 ? 'col-span-2' : '')
              : i === 0 ? 'col-span-2 row-span-2'
              : n === 3 ? 'col-span-2'
              : n === 4 && i === 1 ? 'col-span-2' : ''
            return (
              <button key={src + i} type="button" onClick={() => setViewer(i)} className={`relative overflow-hidden bg-neutral-100 group ${span}`} aria-label={`Open photo ${i + 1} of ${images.length}`}>
                <Image src={src} alt={i === 0 ? title : ''} fill priority={i === 0} className="object-cover text-transparent transition-[transform,filter] duration-300 ease-out group-hover:scale-[1.02] group-hover:brightness-95" sizes={i === 0 ? '50vw' : '25vw'} />
              </button>
            )
          })}
          {images.length > 1 && (
            <button type="button" onClick={() => setViewer(0)} className="absolute bottom-4 right-4 h-10 px-4 inline-flex items-center gap-2 rounded-lg bg-white text-ink text-sm font-medium shadow-md transition-transform duration-150 ease-out active:scale-[0.97] hover:bg-neutral-50">
              <HugeiconsIcon icon={GridViewIcon} className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
              See all {images.length} photos
            </button>
          )}
        </div>
      </div>

      {/* Full-screen viewer */}
      {viewer !== null && (
        <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-[2000] bg-black flex flex-col"
          onKeyDown={e => {
            if (e.key === 'Escape') setViewer(null)
            if (e.key === 'ArrowRight') setViewer(v => (v! + 1) % images.length)
            if (e.key === 'ArrowLeft') setViewer(v => (v! - 1 + images.length) % images.length)
          }} tabIndex={-1} ref={el => el?.focus()}>
          <div className="flex items-center justify-between px-4 h-14 pt-[env(safe-area-inset-top)] text-white">
            <span className="text-sm tabular-nums">{viewer + 1} / {images.length}</span>
            <button type="button" onClick={() => setViewer(null)} className="w-11 h-11 grid place-items-center" aria-label="Close">
              <HugeiconsIcon icon={Cancel01Icon} className="w-6 h-6" strokeWidth={1.7} aria-hidden="true" />
            </button>
          </div>
          <div className="relative flex-1">
            <Image src={images[viewer]} alt="" fill className="object-contain" sizes="100vw" />
            {images.length > 1 && (
              <>
                <button type="button" onClick={() => setViewer((viewer - 1 + images.length) % images.length)} className="absolute left-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 text-white grid place-items-center" aria-label="Previous photo"><HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden="true" /></button>
                <button type="button" onClick={() => setViewer((viewer + 1) % images.length)} className="absolute right-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 text-white grid place-items-center" aria-label="Next photo"><HugeiconsIcon icon={ArrowRight01Icon} aria-hidden="true" /></button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
