import type { NextRequest } from 'next/server'

import { TRPCError } from '@trpc/server'

import {
  createApiCaller,
  internalServerErrorResponse,
  trpcErrorResponse,
} from '../helpers'

export const GET = async (req: NextRequest) => {
  try {
    const caller = await createApiCaller(req)
    const result = await caller.healthcheck()

    return Response.json(result, { status: 200 })
  } catch (error) {
    if (error instanceof TRPCError) {
      return trpcErrorResponse(error, 'Healthcheck failed')
    }

    return internalServerErrorResponse()
  }
}
