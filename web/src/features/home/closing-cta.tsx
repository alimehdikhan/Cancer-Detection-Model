import { ArrowRight, Info } from 'lucide-react'
import { Link } from 'react-router'

import { Section } from '@/components/layout/primitives'
import { Reveal } from '@/components/magic/reveal'
import { Button } from '@/components/ui/button'
import { ANALYZE_PATH, type AnalyzeLocationState, analyzePrefetchProps } from '@/hooks/useGoToAnalyze'
import { DISCLAIMER } from '@/lib/site'

/** Closing call to action, with the disclaimer. */
export function ClosingCta() {
  return (
    <Section className="py-20 sm:py-24 lg:py-32" aria-labelledby="cta-title" bordered>
      <Reveal>
        <div className="rounded-[20px] border border-line bg-surface px-6 py-16 text-center shadow-xs sm:px-12 sm:py-24 lg:py-28 dark:shadow-[inset_0_1px_0_0_var(--highlight)]">
          <p className="eyebrow">Ready when you are</p>
          <h2 id="cta-title" className="mx-auto mt-5 max-w-[22ch] text-h2 text-balance text-fg">
            Wondering about a spot? Take a second look
          </h2>
          <p className="mx-auto mt-5 max-w-[34em] text-[1.0625rem] leading-[1.47] text-pretty text-fg-2 sm:text-lg">
            It takes a few seconds, your photo is never stored, and you get a calibrated ranking with plain next steps.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3 sm:gap-4">
            <Button size="lg" asChild>
              <Link to={ANALYZE_PATH} state={{ focusDropzone: true } satisfies AnalyzeLocationState} {...analyzePrefetchProps}>
                Analyze a photo
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/conditions">Learn the seven types</Link>
            </Button>
          </div>
          <p className="mx-auto mt-12 flex max-w-xl items-start justify-center gap-2 text-left text-[0.8125rem] leading-[1.5] tracking-[0.005em] text-fg-3 sm:text-center">
            <Info className="mt-px size-3.5 shrink-0" aria-hidden="true" />
            <span>{DISCLAIMER}</span>
          </p>
        </div>
      </Reveal>
    </Section>
  )
}
