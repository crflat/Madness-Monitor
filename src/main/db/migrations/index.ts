import m001_initial from './001_initial.sql?raw'
import m002_kenpom_snapshots from './002_kenpom_snapshots.sql?raw'

export interface Migration {
  version: string
  sql: string
}

export const MIGRATIONS: Migration[] = [
  { version: '001_initial', sql: m001_initial },
  { version: '002_kenpom_snapshots', sql: m002_kenpom_snapshots }
]
