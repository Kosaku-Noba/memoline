#!/bin/bash

echo "🚀 Starting memoline development servers..."

# Check if PostgreSQL is running
if ! pg_isready -q; then
  echo "❌ PostgreSQL is not running. Please start it first."
  exit 1
fi

# Check if database exists
if ! psql -lqt | cut -d \| -f 1 | grep -qw memoline; then
  echo "📦 Creating database..."
  createdb memoline
  psql memoline < api/schema.sql
  echo "✅ Database created"
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies..."
  pnpm install
fi

# Start both servers
echo "🌐 Starting API server on http://localhost:3000"
echo "🌐 Starting Web server on http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop all servers"

trap 'kill $(jobs -p)' EXIT

cd api && pnpm dev &
cd web && pnpm dev &

wait
