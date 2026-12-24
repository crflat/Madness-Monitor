export interface ranking {
  season: number
  seasonType: 'postseason' | 'regular' | 'preseason'
  week: number
  pollDate: string | null
  pollType: string
  teamId: number
  team: string
  conference: string | null
  ranking: number | null
  points: number | null
  firstPlaceVotes: number | null
}

export interface team {
  id: number
  sourceId: string
  school: string
  mascot: string | null
  abbreviation: string | null
  displayName: string | null
  shortDisplayName: string | null
  primaryColor: string | null
  secondaryColor: string | null
  currentVenueId: number | null
  currentVenue: string | null
  currentCity: string | null
  currentState: string | null
  conferenceId: number | null
  conference: string | null
}

export type pollType = 'ap' | 'coaches'
export type rankingRow = ranking & { ranking: number }

export interface pollRow {
  season_id: number
  season_type: 'preseason' | 'regular' | 'postseason'
  week: number // 1 is preseason poll
  release_date: string | null
  team_id: number
  team_name: string
  ranking: number
}

export interface teamSeasonInput {
  season_id: number
  team_id: number
  neutral_wins: number
  neutral_losses: number
  ist_winner: 'yes' | 'no' | 'unknown' | 'na'
  won_first_conf_game: 'yes' | 'no' | 'unknown'
  healthy: 'yes' | 'no' | 'unknown'
}
