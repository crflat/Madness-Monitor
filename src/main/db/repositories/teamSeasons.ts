import { getDb } from '../connection'
import type { teamSeasonInput } from '../../../shared/types'

export function ensureTeamSeason(seasonId: number): number {
  return getDb()
    .prepare(
      `INSERT INTO team_seasons (season_id, team_id)
    SELECT ?, team_id FROM teams
    WHERE conference IS NOT NULL
    ON CONFLICT(season_id, team_id) DO NOTHING`
    )
    .run(seasonId).changes
}

export function updateTeamSeason(input: teamSeasonInput): void {
  const result = getDb()
    .prepare(
      `UPDATE team_seasons
    SET neutral_wins = ?, neutral_losses = ?, ist_winner = ?, won_first_conf_game = ?, healthy = ?
    WHERE season_id = ? AND team_id = ?`
    )
    .run(
      input.neutral_wins,
      input.neutral_losses,
      input.ist_winner,
      input.won_first_conf_game,
      input.healthy,
      input.season_id,
      input.team_id
    )
  if (result.changes === 0) {
    throw new Error(
      `No team season found for season_id=${input.season_id} and team_id=${input.team_id}`
    )
  }
}
