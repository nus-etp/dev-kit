import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, waitFor } from 'storybook/test'
import { AppDecorator } from '~storybook/decorators'
import { authHandlers } from '~tests/msw/handlers/auth'

import { withChromaticModes } from '@acme/storybook-config'

import { SignInPageComponent } from '~/app/(public)/sign-in/_components/_page'

const meta: Meta<typeof SignInPageComponent> = {
  title: 'Pages/SignInPage',
  component: SignInPageComponent,
  decorators: [AppDecorator],
  parameters: {
    ...withChromaticModes(['desktop', 'tablet', 'mobile']),
    layout: 'fullscreen',
    msw: {
      handlers: [authHandlers.signIn.success()],
    },
  },
}

export default meta

type Story = StoryObj<typeof meta>

const LOG_IN_LABEL = /log in/iu

export const LoginStep: Story = {}

export const LoginStepRequiredError: Story = {
  play: async ({ canvas, userEvent }) => {
    const submitButton = canvas.getByRole('button', { name: 'Get OTP' })
    await userEvent.click(submitButton)

    await expect(
      await canvas.findByText('Please enter an email address.')
    ).toBeInTheDocument()
  },
}

export const LoginStepLoading: Story = {
  parameters: {
    msw: {
      handlers: [authHandlers.signIn.loading()],
    },
  },
  play: async ({ canvas, userEvent }) => {
    const emailInput = canvas.getByLabelText(LOG_IN_LABEL)
    const submitButton = canvas.getByRole('button', { name: 'Get OTP' })

    await userEvent.type(emailInput, 'example@nus.edu.sg')
    await userEvent.click(submitButton)
  },
}

export const VerifyOtpStep: Story = {
  play: async ({ canvas, userEvent }) => {
    const emailInput = canvas.getByLabelText(LOG_IN_LABEL)
    const submitButton = canvas.getByRole('button', { name: 'Get OTP' })

    await userEvent.type(emailInput, 'example@nus.edu.sg')
    await userEvent.click(submitButton)
  },
}

export const VerifyOtpStepError: Story = {
  play: async ({ canvas, context, userEvent }) => {
    await VerifyOtpStep.play?.(context)
    await waitFor(async () => {
      const submitButton = canvas.getByRole('button', { name: 'Log in' })

      await userEvent.click(submitButton)
    })
  },
}
