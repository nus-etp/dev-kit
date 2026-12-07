import Image from 'next/image'
import Link from 'next/link'

import { WHATS_NEW_ROUTE } from '~/constants'
import { env } from '~/env'

export const AppFooter = () => (
  <footer className="mt-auto border-t border-base-divider-medium px-4 py-3">
    <div className="container mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-base-content-medium">
      <span className="flex flex-wrap items-center gap-1.5">
        Built with <span aria-hidden="true">❤️</span>
        <span className="sr-only">love</span> by
        <a
          href="https://nusx.edu.sg/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center"
        >
          <Image
            src="/assets/nusx-logo-black.svg"
            alt="NUSX"
            width={81}
            height={25}
            className="inline-block h-4 w-auto"
          />
        </a>
      </span>
      <Link
        href={WHATS_NEW_ROUTE}
        className="font-medium text-base-content-medium hover:text-base-content-strong hover:underline"
      >
        v{env.NEXT_PUBLIC_APP_VERSION} · What&apos;s new
      </Link>
    </div>
  </footer>
)
