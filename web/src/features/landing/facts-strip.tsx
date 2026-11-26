import { Container } from '@/components/layout/primitives'
import { Reveal } from '@/components/magic/reveal'

import { FACTS_ID } from './anchors'

/** Real, checkable facts only: the dataset, its size, the classes, calibration and privacy. */
const FACTS = [
  { value: 'HAM10000', label: 'The research dataset it learned from' },
  { value: '10,015', label: 'Dermatoscopic images in that dataset' },
  { value: '7', label: 'Lesion types it ranks every photo against' },
  { value: 'Calibrated', label: 'Once trained, 70% means about 70%' },
  { value: 'Never stored', label: 'Photos are read in memory, then discarded' },
] as const

/** A strip of facts directly under the hero. */
export function FactsStrip() {
  return (
    <section id={FACTS_ID} tabIndex={-1} aria-label="Key facts" className="pt-14 pb-20 outline-none sm:pb-24 lg:pt-20 lg:pb-32">
      <Container>
        <Reveal>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-10 border-t border-line pt-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-10">
            {FACTS.map((fact) => (
              <li key={fact.value} className="flex flex-col gap-2">
                <p className="font-serif text-[1.875rem] leading-none font-[420] tracking-[-0.015em] text-fg tabular sm:text-[2.125rem]">
                  {fact.value}
                </p>
                <p className="max-w-[16rem] text-sm text-pretty text-fg-2">{fact.label}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  )
}
