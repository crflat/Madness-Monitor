import { getDb } from '../connection'
import { ranking, pollType, rankingRow, pollRow } from '../../../shared/types'

function toPollType(s: string): pollType {
  return s.toLowerCase().includes('coach') ? 'coaches' : 'ap'
}

export function saveRankings(rows: ranking[]): number {
  const db = getDb()

  const teamExists = db.prepare(`SELECT 1 FROM teams WHERE team_id = ?`)
  const deleteWeek = db.prepare(
    `DELETE FROM ap_ranks WHERE season_id = ? AND season_type = ? AND poll_type = ? AND week = ?`
  )
  const insertRanking = db.prepare(
    `INSERT INTO ap_ranks (season_id, season_type, poll_type, week, release_date, team_id, ranking) VALUES (?, ?, ?, ?, ?, ?, ?)`
  )

  const ranked = rows.filter((r): r is rankingRow => r.ranking !== null)

  const missing = new Set<string>()
  for (const r of ranked) {
    if (!teamExists.get(r.teamId)) missing.add(`${r.team} (${r.teamId})`)
  }

  if (missing.size > 0) {
    throw new Error(
      `Poll references unknown teams — refresh teams first: ${[...missing].join(', ')}`
    )
  }

  const saveAll = db.transaction((input: rankingRow[]): number => {
    const clearedWeeks = new Set<string>()
    let saved = 0

    for (const r of input) {
      const pollType = toPollType(r.pollType)
      const weekKey = `${r.season}|${r.seasonType}|${pollType}|${r.week}`
      if (!clearedWeeks.has(weekKey)) {
        deleteWeek.run(r.season, r.seasonType, pollType, r.week)
        clearedWeeks.add(weekKey)
      }
      const releaseDate = r.pollDate ? r.pollDate.slice(0, 10) : null
      insertRanking.run(r.season, r.seasonType, pollType, r.week, releaseDate, r.teamId, r.ranking)
      saved++
    }

    return saved
  })

  return saveAll(ranked)
}

export function getPolls(seasonId: number): pollRow[] {
  return getDb()
    .prepare(
      `SELECT r.season_id, r.season_type, r.week, r.release_date, r.team_id, t.team_name, r.ranking
       FROM ap_ranks r
       JOIN teams t ON t.team_id = r.team_id
       WHERE r.season_id = ? AND r.poll_type = 'ap' AND r.season_type = 'regular'
       ORDER BY r.week, r.ranking, t.team_name`
    )
    .all(seasonId) as pollRow[]
}

const FIRST_POLL_SEASON = 1949 // the AP poll began in 1948-49

export function getSeasonOptions(): number[] {
  const rows = getDb()
    .prepare('SELECT season_id FROM seasons WHERE season_id >= ? ORDER BY season_id DESC')
    .all(FIRST_POLL_SEASON) as { season_id: number }[]
  return rows.map((r) => r.season_id)
}
