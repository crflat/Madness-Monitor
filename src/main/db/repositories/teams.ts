import { getDb } from '../connection'
import { team, ranking } from '../../../shared/types'

export function saveTeams(rows: team[]): number {
  const db = getDb()

  const upsertTeam =
    db.prepare(`INSERT INTO teams (team_id, team_name, conference) VALUES (?, ?, ?) ON CONFLICT (team_id) DO UPDATE SET 
      team_name = excluded.team_name,
      conference = excluded.conference`)

  const setPower = getDb().prepare(`UPDATE teams SET is_power =
    CASE WHEN conference IN ('ACC','Big Ten','Big 12','SEC','Big East') THEN 1 ELSE 0 END;`)

  const saveAll = db.transaction((input: team[]): number => {
    let saved = 0

    for (const t of input) {
      const name = t.displayName ?? t.school
      if (t.id === null) continue
      upsertTeam.run(t.id, name, t.conference)
      saved++
    }
    setPower.run()
    return saved
  })

  return saveAll(rows)
}

export function countTeams(): number {
  const rows = getDb().prepare('SELECT COUNT(*) AS n FROM teams').get() as { n: number }
  return rows.n
}

export function addMissingTeams(rows: ranking[]): number {
  const db = getDb()
  const insert = db.prepare(
    `INSERT INTO teams (team_id, team_name) VALUES (?, ?) ON CONFLICT (team_id) DO NOTHING`
  )

  const addAll = db.transaction((input: ranking[]): number => {
    let added = 0
    for (const r of input) {
      if (r.ranking === null) continue
      added += insert.run(r.teamId, r.team).changes
    }
    return added
  })

  return addAll(rows)
}
