import postgres from 'postgres'

const sql = postgres({
  host: '/var/run/postgresql',
  database: 'memoline'
})

export default sql
