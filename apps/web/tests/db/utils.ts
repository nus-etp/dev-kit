import { db } from '@acme/db'

import type { Prisma } from '@acme/db/client'

export const resetTables = async (tableNames: Prisma.ModelName[]) => {
  const tables = tableNames.map((tableName) => `"${tableName}"`).join(', ')

  await db.$executeRawUnsafe(`TRUNCATE TABLE ${tables} CASCADE;`)
}
