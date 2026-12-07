import type { NextRequest } from 'next/server'

import type { TRPCError } from '@trpc/server'
import { getHTTPStatusCodeFromError } from '@trpc/server/http'

import { createTRPCContext } from '~/server/api/trpc'
import { callerFactory } from '~/trpc/caller'

export const createApiCaller = async (req: NextRequest, resHeaders?: Headers) =>
  callerFactory(
    await createTRPCContext({
      headers: req.headers,
      resHeaders,
    })
  )

export const trpcErrorResponse = (
  error: TRPCError,
  fallbackMessage = 'Request failed',
  headers?: HeadersInit
) =>
  Response.json(
    { error: error.message === '' ? fallbackMessage : error.message },
    { status: getHTTPStatusCodeFromError(error), headers }
  )

export const internalServerErrorResponse = (headers?: HeadersInit) =>
  Response.json({ error: 'Internal server error' }, { status: 500, headers })
