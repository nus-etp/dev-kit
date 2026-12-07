import type { Metadata } from 'next'

import { RELEASE_NOTES } from './release-notes'
import type { ReleaseSection } from './release-notes'

import { env } from '~/env'

export const metadata: Metadata = {
  title: "What's new",
}

const NEUTRAL_SECTION_STYLE = 'bg-base-canvas-alt text-base-content-strong'

const SECTION_STYLES = new Map([
  ['Added', 'bg-utility-feedback-success-subtle text-utility-feedback-success'],
  ['Changed', 'bg-utility-feedback-info-subtle text-utility-feedback-info'],
  ['Fixed', 'bg-utility-feedback-warning-subtle text-utility-feedback-warning'],
  [
    'Security',
    'bg-utility-feedback-critical-subtle text-utility-feedback-critical',
  ],
  ['Removed', NEUTRAL_SECTION_STYLE],
  ['Deprecated', NEUTRAL_SECTION_STYLE],
])

const SectionLabel = ({ title }: { title: ReleaseSection['title'] }) => {
  const className = SECTION_STYLES.get(title) ?? NEUTRAL_SECTION_STYLE

  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}
    >
      {title}
    </span>
  )
}

export default function WhatsNewPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold">What&apos;s new</h1>
        <p className="text-sm text-base-content-medium">
          Release notes for {env.NEXT_PUBLIC_APP_NAME}. You are running version{' '}
          {env.NEXT_PUBLIC_APP_VERSION}.
        </p>
      </div>

      <div className="flex flex-col gap-10">
        {RELEASE_NOTES.map((release) => (
          <section key={release.version} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-base-divider-medium pb-2">
              <h2 className="text-xl font-semibold">v{release.version}</h2>
              <time
                className="text-sm text-base-content-medium"
                dateTime={release.date}
              >
                {release.date}
              </time>
            </div>

            {release.summary !== undefined && (
              <p className="text-sm text-base-content-default">
                {release.summary}
              </p>
            )}

            {release.sections.map((section) => (
              <div key={section.title} className="flex flex-col gap-2">
                <SectionLabel title={section.title} />
                <ul className="list-disc space-y-1 pl-5 text-sm text-base-content-default">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
