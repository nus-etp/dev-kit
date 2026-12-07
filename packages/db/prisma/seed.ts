import { db } from '../src/index'

const main = async () => {
  await Promise.resolve()
}

try {
  await main()
} catch (error: unknown) {
  console.error(error)
  process.exit(1)
} finally {
  await db.$disconnect()
}
