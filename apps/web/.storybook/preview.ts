import type { Preview } from '@storybook/nextjs-vite'
import { initialize, mswLoader } from 'msw-storybook-addon'

import { viewport } from '@acme/storybook-config'

import { ibmPlexMono, inter } from '~/lib/fonts'
import '../src/app/globals.css'

// Initialize MSW
initialize({
  onUnhandledRequest: 'bypass',
})

const COLOR_CONTROL = /(?:background|color)$/iu
const DATE_CONTROL = /Date$/iu

const preview: Preview = {
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    layout: 'fullscreen',
    viewport,
    chromatic: {
      prefersReducedMotion: 'reduce',
    },
    controls: {
      matchers: {
        color: COLOR_CONTROL,
        date: DATE_CONTROL,
      },
    },
  },
  decorators: [
    (Story) => {
      // Apply the same font classes as the main app
      document.documentElement.classList.add(
        ibmPlexMono.variable,
        inter.variable,
        'text-base-content-default',
        'font-sans',
        'antialiased'
      )

      return Story()
    },
  ],
  loaders: [mswLoader],
}

export default preview
