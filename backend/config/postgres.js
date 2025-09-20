// config/postgres.js
import { Pool } from 'pg'
import 'dotenv/config'

// Use DATABASE_URL instead of PGHOST/PGPORT etc.
// This works better on Render since Supabase pooler provides IPv4 endpoints.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // required for Supabase / managed Postgres
  },
})

export default pool
