'use client'

import Image from 'next/image'

import { SignInWizard } from './wizard/wizard'

import { env } from '~/env'

/**
 * Exported for testing.
 */
export const SignInPageComponent = () => (
  <div className="flex flex-1 lg:bg-linear-to-r lg:from-interaction-main-subtle-default lg:from-50% lg:to-base-canvas-default lg:to-50%">
    <div className="mx-auto flex flex-1 flex-col gap-2 lg:container lg:grid lg:grid-cols-12 lg:gap-4">
      <div className="col-span-4 flex min-h-55 items-center bg-interaction-main-subtle-default max-sm:hidden lg:col-span-7 lg:h-full">
        <div className="max-w-xl px-4 lg:px-12">
          <h1 className="prose-responsive-display-heavy text-base-content-brand">
            Welcome to {env.NEXT_PUBLIC_APP_NAME}.
          </h1>
          <p className="mt-4 prose-body-1 text-base-content-default">
            Sign in to your account to get started.
          </p>
        </div>
      </div>
      <div className="mt-8 flex-1 grid-cols-12 md:grid lg:col-span-3 lg:col-start-9 lg:mt-[40%] lg:flex">
        <div className="flex size-full flex-col gap-4 max-lg:px-4 md:col-span-6 md:col-start-4">
          <Image
            src="/assets/nusx-logo.svg"
            alt={env.NEXT_PUBLIC_APP_NAME}
            width={161}
            height={50}
            className="h-10 w-auto"
            priority
          />
          <h2 className="prose-h3 text-base-content-brand">
            {env.NEXT_PUBLIC_APP_NAME}
          </h2>
          <SignInWizard />
        </div>
      </div>
    </div>
  </div>
)
