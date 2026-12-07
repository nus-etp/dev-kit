import { useState, useTransition } from 'react'

import { useRouter } from 'next/navigation'

import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from '@opengovsg/oui'
import { cn } from '@opengovsg/oui-theme'
import { Button } from '@opengovsg/oui/button'
import { Spinner } from '@opengovsg/oui/spinner'
import { useMutation } from '@tanstack/react-query'
import { Controller, useForm } from 'react-hook-form'
import { useInterval } from 'usehooks-ts'

import { useSignInWizard } from '../context'

import { Infobox } from '@acme/ui/infobox'
import { TextField } from '@acme/ui/text-field'
import { useTRPC } from '~/trpc/react'
import { emailVerifyOtpSchema } from '~/validators/auth'

export const VerificationStep = () => {
  const router = useRouter()
  const [showOtpDelayMessage, setShowOtpDelayMessage] = useState(false)
  const trpc = useTRPC()

  const {
    vfnStepData,
    timer,
    setVfnStepData,
    resetTimer,
    newChallenge,
    getVerifier,
    clearVerifierMap,
  } = useSignInWizard()

  const [isChallengePending, startChallengeTransition] = useTransition()
  const codeVerifier = getVerifier(vfnStepData?.codeChallenge ?? '') ?? ''

  useInterval(
    () => {
      setShowOtpDelayMessage(true)
    },
    // Show otp delay info message after 15 seconds.
    showOtpDelayMessage ? null : 15_000
  )

  const { control, handleSubmit, resetField, setFocus, setError } = useForm({
    resolver: zodResolver(emailVerifyOtpSchema.omit({ codeVerifier: true })),
    defaultValues: {
      email: vfnStepData?.email ?? '',
      token: '',
    },
  })

  const verifyOtpMutation = useMutation(
    trpc.auth.email.verifyOtp.mutationOptions({
      onSuccess: () => {
        clearVerifierMap()
        router.refresh()
      },
      onError: (error) => {
        setError('token', { message: error.message })
      },
    })
  )

  const resendOtpMutation = useMutation(
    trpc.auth.email.login.mutationOptions({
      onSuccess: (res, req) => {
        setVfnStepData({
          email: res.email,
          otpPrefix: res.otpPrefix,
          codeChallenge: req.codeChallenge,
        })
        resetField('token')
        setFocus('token')
        // On success, restart the timer before this can be called again.
        resetTimer()
      },
      onError: (error) => {
        setError('token', { message: error.message })
      },
    })
  )

  const isResendPending = resendOtpMutation.isPending || isChallengePending

  const resendOtp = (email: string) => {
    startChallengeTransition(async () => {
      const codeChallenge = await newChallenge()

      if (codeChallenge === null) {
        toast.error(
          'Something went wrong generating a sign-in challenge. Please try again.'
        )

        return
      }

      resendOtpMutation.mutate({ email, codeChallenge })
    })
  }

  const handleResendOtp = () => {
    if (
      timer > 0 ||
      vfnStepData === undefined ||
      vfnStepData.email === '' ||
      isResendPending
    ) {
      return
    }

    resendOtp(vfnStepData.email)
  }

  const submitOtp = handleSubmit(({ email, token }) => {
    verifyOtpMutation.mutate({ email, token, codeVerifier })
  })

  if (vfnStepData === undefined) {
    return null
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        submitOtp(event).catch(console.error)
      }}
      className="flex flex-1 flex-col gap-4"
    >
      <Controller
        control={control}
        name="token"
        render={({ field, fieldState: { error } }) => (
          <TextField
            size="xs"
            classNames={{
              inputGroup: 'inline-flex',
              input: 'rounded-l-none',
            }}
            inputProps={{
              placeholder: 'Enter your OTP here',
            }}
            startContent={
              <div
                aria-label={`OTP prefix is ${vfnStepData.otpPrefix}`}
                className="-mr-px inline-flex items-center rounded-l-sm border border-base-divider-strong bg-interaction-support-disabled px-3 prose-body-2 text-base-content-default"
              >
                {vfnStepData.otpPrefix} -
              </div>
            }
            errorMessage={error?.message}
            isRequired
            isInvalid={Boolean(error)}
            {...field}
            label={`Enter the OTP sent to ${vfnStepData.email}`}
          />
        )}
      />
      <div className="flex flex-col gap-3">
        <Button size="sm" isPending={verifyOtpMutation.isPending} type="submit">
          Log in
        </Button>
        {showOtpDelayMessage && (
          <Infobox size="sm">
            OTP might be delayed due to government email traffic. Try again
            later.
          </Infobox>
        )}
        <Button
          type="button"
          variant="unstyled"
          disableRipple
          className={cn(
            'h-auto w-fit min-w-auto gap-0 self-end rounded-none p-0 prose-caption-2 whitespace-pre enabled:underline disabled:text-interaction-support-disabled-content'
          )}
          size="xs"
          onPress={handleResendOtp}
          isPending={isResendPending}
          isDisabled={timer > 0}
          spinner={
            <Spinner
              size="sm"
              classNames={{
                base: 'size-4 min-h-[21px]',
                wrapper: 'h-4 w-4',
                circle1: 'border-2',
                circle2: 'border-2',
              }}
            />
          }
        >
          Resend OTP
          <span data-chromatic="ignore">{timer > 0 && ` in ${timer}s`}</span>
        </Button>
      </div>
    </form>
  )
}
