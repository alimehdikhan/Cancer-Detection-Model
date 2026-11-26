import { ArrowLeft, ArrowUpRight, BookOpen, Cpu, Info } from 'lucide-react'
import { Link, useLocation } from 'react-router'

import { Container, Eyebrow } from '@/components/layout/primitives'
import { SpotlightCard } from '@/components/magic/spotlight-card'
import { Button } from '@/components/ui/button'
import { IconTile } from '@/components/layout/icon-tile'
import { usePageTitle } from '@/components/layout/page-title'
import { ANALYZE_PATH, type AnalyzeLocationState, analyzePrefetchProps } from '@/hooks/useGoToAnalyze'
import { middleTruncate } from '@/lib/format'

const PLACES = [
  { to: '/model', icon: Cpu, title: 'Model card', body: 'What is running and how it was measured.' },
  { to: '/conditions', icon: BookOpen, title: 'Conditions', body: 'The seven lesion types and the ABCDE signs.' },
  { to: '/about', icon: Info, title: 'About', body: 'The pipeline, privacy and limitations.' },
]

export default function NotFoundRoute() {
  usePageTitle('Page not found')
  const { pathname } = useLocation()

  return (
    <section aria-labelledby="page-title" className="relative isolate overflow-hidden">
      <Container className="flex min-h-[calc(100svh-6.5rem)] flex-col items-center justify-center gap-6 py-16 text-center sm:gap-7 sm:py-20">
        <p
          aria-hidden="true"
          className="animate-rise font-serif text-[clamp(5rem,16vw,9rem)] leading-none font-[380] tracking-[-0.03em] text-fg-3 tabular"
        >
          404
        </p>
        <Eyebrow className="animate-rise max-w-full" style={{ animationDelay: '60ms' }}>
          <span className="truncate">
            No page at <span className="normal-case">{middleTruncate(pathname, 32)}</span>
          </span>
        </Eyebrow>
        <h1 id="page-title" className="animate-rise text-h2 text-balance text-fg" style={{ animationDelay: '120ms' }}>
          This page doesn’t exist
        </h1>
        <p
          className="animate-rise max-w-[34em] text-[1.0625rem] leading-[1.47] text-pretty text-fg-2 sm:text-lg"
          style={{ animationDelay: '160ms' }}
        >
          The link may be broken, or the page may have moved. Everything Dermsight does starts from the analyser.
        </p>
        <div className="animate-rise flex flex-wrap justify-center gap-3" style={{ animationDelay: '200ms' }}>
          <Button asChild size="lg">
            <Link to="/">
              <ArrowLeft aria-hidden="true" />
              Back to home
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link
              to={ANALYZE_PATH}
              state={{ focusDropzone: true } satisfies AnalyzeLocationState}
              {...analyzePrefetchProps}
            >
              Analyze a photo
            </Link>
          </Button>
        </div>

        <nav
          aria-label="Other pages"
          className="animate-rise mt-10 w-full max-w-3xl sm:mt-12"
          style={{ animationDelay: '260ms' }}
        >
          <ul className="grid gap-4 text-left sm:grid-cols-3 sm:gap-5">
            {PLACES.map((place) => (
              <SpotlightCard as="li" key={place.to} className="p-0">
                <Link to={place.to} className="group flex h-full flex-col gap-3 rounded-2xl p-6">
                  <span className="flex items-center justify-between">
                    <IconTile icon={place.icon} />
                    <ArrowUpRight
                      className="size-4 text-fg-3 transition-transform duration-200 ease-out-quint group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="font-medium text-fg">{place.title}</span>
                  <span className="text-[0.9375rem] leading-[1.47] text-pretty text-fg-2">{place.body}</span>
                </Link>
              </SpotlightCard>
            ))}
          </ul>
        </nav>
      </Container>
    </section>
  )
}
