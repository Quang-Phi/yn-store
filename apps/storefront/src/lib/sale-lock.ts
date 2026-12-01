import { open, stat, unlink } from "node:fs/promises"
import path from "node:path"

const lockPath = path.join(process.cwd(), "src/data/sale-book.lock")

let tail: Promise<unknown> = Promise.resolve()

export function withSaleLock<T>(task: () => Promise<T>): Promise<T> {
  if (process.env.DATABASE_URL) {
    return import("@/lib/sale-db").then((db) => db.withDatabaseLock(task))
  }
  const run = tail.then(() => lockFile(task), () => lockFile(task))
  tail = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

async function lockFile<T>(task: () => Promise<T>) {
  const handle = await acquire()
  try {
    return await task()
  } finally {
    await handle.close().catch(() => undefined)
    await unlink(lockPath).catch(() => undefined)
  }
}

async function acquire() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      return await open(lockPath, "wx")
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code
      if (code !== "EEXIST") throw error
      const info = await stat(lockPath).catch(() => null)
      if (info && Date.now() - info.mtimeMs > 15_000) {
        await unlink(lockPath).catch(() => undefined)
        continue
      }
      await new Promise((resolve) => setTimeout(resolve, 25 + attempt))
    }
  }
  throw new Error("Không khóa được sổ bán hàng.")
}
