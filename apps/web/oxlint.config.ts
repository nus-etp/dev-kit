import type { OxlintOverride } from 'oxlint'

import { acme } from '@acme/oxlint-config/acme.ts'
import { defineAcmeConfig } from '@acme/oxlint-config/define.ts'
import { next } from '@acme/oxlint-config/next.ts'
import {
  playwrightE2eRules,
  playwrightJsPlugins,
} from '@acme/oxlint-config/playwright.ts'
import reactQuery from '@acme/oxlint-config/react-query.ts'
import { react } from '@acme/oxlint-config/react.ts'
import sharedConfig from '@acme/oxlint-config/shared.ts'
import { storybookOverrides } from '@acme/oxlint-config/storybook.ts'
import { tailwindcssOxlint } from '@acme/oxlint-config/tailwindcss.ts'
import { vitest } from '@acme/oxlint-config/vitest.ts'

const restrictProcessEnvImport = {
  name: 'process',
  importNames: ['env'],
  message:
    "Use `import { env } from '~/env'` instead to ensure validated types.",
}

const restrictedProperties = [
  {
    object: 'process',
    property: 'env',
    message:
      "Use `import { env } from '~/env'` instead to ensure validated types.",
  },
  {
    property: 'transaction',
    allowObjects: ['db'],
    message:
      'Use db.$transaction(). The Prisma-Kysely extension does not support $kysely.transaction().',
  },
]

const restrictPublicProcedure = {
  group: ['**/trpc'],
  importNames: ['publicProcedure'],
  allowTypeImports: true,
  message:
    'Use protectedProcedure. Public procedures are limited to auth and healthcheck.',
}

const restrictImports: [
  'error',
  {
    paths: (typeof restrictProcessEnvImport)[]
    patterns: (typeof restrictPublicProcedure)[]
  },
] = [
  'error',
  {
    paths: [restrictProcessEnvImport],
    patterns: [restrictPublicProcedure],
  },
]

const config = defineAcmeConfig({
  extends: [
    sharedConfig,
    react,
    next,
    vitest,
    reactQuery,
    tailwindcssOxlint('src/app/globals.css'),
    acme,
  ],
  ignorePatterns: ['public/mockServiceWorker.js'],
  overrides: [
    {
      files: ['**/*.{js,ts,tsx}'],
      rules: {
        'react/jsx-no-constructed-context-values': 'off',
        'no-restricted-properties': ['error', ...restrictedProperties],
        'no-restricted-imports': restrictImports,
      },
    },
    {
      files: ['src/server/api/root.ts', 'src/server/api/routers/auth/**'],
      rules: {
        'no-restricted-imports': ['error', restrictProcessEnvImport],
      },
    },
    {
      files: [
        'src/app/api/auth/google/login/route.ts',
        'src/app/api/auth/okta/login/route.ts',
      ],
      rules: {
        'react-doctor/nextjs-no-side-effect-in-get-handler': 'off',
      },
    },
    {
      files: ['**/env.ts'],
      rules: {
        'no-restricted-properties': 'off',
        'no-restricted-imports': 'off',
      },
    },
    {
      files: [
        'src/proxy.ts',
        'src/instrumentation.ts',
        'next.config.js',
        'playwright.config.ts',
        'vitest.config.ts',
      ],
      rules: {
        'no-restricted-properties': 'off',
        'no-restricted-imports': 'off',
      },
    },
    ...storybookOverrides,
    {
      files: ['tests/e2e/**'],
      jsPlugins: [...playwrightJsPlugins],
      rules: {
        ...playwrightE2eRules,
        'playwright/expect-expect': [
          'error',
          { assertFunctionPatterns: ['^expect'] },
        ],
      },
    },
    {
      files: [
        'tests/db/**',
        'tests/redis/**',
        'src/server/modules/mail/__mocks__/**',
      ],
      rules: {
        'anti-slop/no-module-mocking': 'off',
      },
    },
    {
      files: [
        '**/__tests__/**',
        '**/__mocks__/**',
        'tests/db/**',
        'tests/redis/**',
      ],
      rules: {
        'typescript/no-unsafe-assignment': 'off',
      },
    },
  ],
})

const dropsEnvGuard = ({ rules }: OxlintOverride) => {
  const rule = rules?.['no-restricted-imports']

  return (
    rule !== undefined &&
    rule !== 'off' &&
    !JSON.stringify(rule).includes(restrictProcessEnvImport.message)
  )
}

const droppedEnvGuard = config.overrides?.find(dropsEnvGuard)

if (droppedEnvGuard) {
  throw new Error(
    `oxlint override for ${droppedEnvGuard.files.join(', ')} sets no-restricted-imports without the ~/env guard.`
  )
}

export default config
