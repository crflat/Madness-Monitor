import { getCBBD_API_KEY } from '../config'
import { team } from '../../shared/types'

export async function importTeams(): Promise<team[]> {
  const CBBD_API_KEY = getCBBD_API_KEY()

  const request: RequestInfo = new Request('https://api.collegebasketballdata.com/teams', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${CBBD_API_KEY}`
    }
  })

  const response = await fetch(request)

  if (!response.ok) {
    throw new Error(`CBBD Teams fetch failed: ${response.status} ${response.statusText}`)
  }

  const teams: team[] = await response.json()

  const filteredTeams = teams.filter((t) => t.conference != null && t.conference.trim() !== '')
  console.log(`Kept ${filteredTeams.length} of ${teams.length}`)

  return filteredTeams
}
