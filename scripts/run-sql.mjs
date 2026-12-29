// Applies a SQL file to the project's Supabase Postgres database.
// Usage: node scripts/run-sql.mjs supabase/migrations/<file>.sql
import { readFileSync } from 'node:fs'
import { Client } from 'pg'

const file = process.argv[2]
if (!file) {
  console.error('Usage: node scripts/run-sql.mjs <sql-file>')
  process.exit(1)
}

const raw = process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL
if (!raw) {
  console.error('POSTGRES_URL is not set')
  process.exit(1)
}

const url = new URL(raw)
url.searchParams.delete('sslmode')

const client = new Client({
  connectionString: url.toString(),
  ssl: { rejectUnauthorized: false },
})

try {
  await client.connect()
  await client.query(readFileSync(file, 'utf8'))
  console.log(`Applied ${file}`)
} catch (error) {
  console.error(`Failed to apply ${file}:`, error.message)
  process.exitCode = 1
} finally {
  await client.end()
}
