/**
 * Separate file from vitest setup due to different execution context
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  getPostgresConnectionString,
  postgres,
  setup,
} from '@opengovsg/testcontainers'
import { PrismaPg } from '@prisma/adapter-pg'

import { PrismaClient } from '@acme/db/client'

type DatabaseContainer = Awaited<ReturnType<typeof startDatabase>>

export const startDatabase = async () => {
  const [dbContainer] = await setup([
    postgres({
      reuse: true,
      // The host port must be the same as in .env.e2e.
      ports: [{ container: 5432, host: 64_321 }],
    }),
  ])

  if (!dbContainer) {
    throw new Error('Database container not started')
  }

  return dbContainer
}

const executeInOrder = async (
  client: PrismaClient,
  statements: string[]
): Promise<void> => {
  const [first, ...rest] = statements

  if (first === undefined) {
    return
  }

  await client.$executeRawUnsafe(first)
  await executeInOrder(client, rest)
}

export const applyMigrations = async (container: DatabaseContainer) => {
  const connectionString = getPostgresConnectionString(container)

  const client = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  })

  const prismaMigrationDir = path.join(
    fileURLToPath(path.dirname(import.meta.url)),
    '..',
    '..',
    '..',
    '..',
    '..',
    'packages',
    'db',
    'prisma',
    'migrations'
  )

  // Running migrations manually; if using `dd-trace`, it intercepts `exec` usage and prevents runs
  const migrationNames = readdirSync(prismaMigrationDir)
    .toSorted()
    .filter((file) => statSync(`${prismaMigrationDir}/${file}`).isDirectory())

  const migrations = migrationNames.map((file) =>
    readFileSync(`${prismaMigrationDir}/${file}/migration.sql`, 'utf-8')
  )

  await executeInOrder(client, migrations)
  console.log(`Applied migrations: ${migrationNames.join(', ')}`)
}

export const setupTestClient = (connectionString: string) => {
  const client = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  })

  return client
}

export const takeDbSnapshot = async (container: DatabaseContainer) => {
  // Saving a snapshot of the database
  const snapshotResult = await container.container.exec(
    [
      'sh',
      '-c',
      `pg_dump -d ${getPostgresConnectionString(container, {
        internal: true,
      })} -Fc -f /tmp/snapshot.dump`,
    ],
    { user: 'root' }
  )

  if (snapshotResult.exitCode === 0) {
    console.log('Database snapshot taken')
  } else {
    console.error(
      'Failed when trying to take a snapshot of the db',
      snapshotResult
    )
  }
}

export const resetDbToSnapshot = async (container: DatabaseContainer) => {
  const resetResult = await container.container.exec([
    'sh',
    '-c',
    `pg_restore --clean --if-exists -d ${getPostgresConnectionString(
      container,
      { internal: true }
    )} /tmp/snapshot.dump`,
  ])

  if (resetResult.exitCode === 0) {
    console.log('Database reset to snapshot')
  } else {
    console.error('Failed when trying to reset the db', resetResult)
  }
}
