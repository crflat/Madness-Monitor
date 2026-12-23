import { getCBBD_API_KEY } from '../config'
import { ranking } from '../../shared/types'

export async function importRankings(season: number): Promise<ranking[]> {
  const CBBD_API_KEY = getCBBD_API_KEY()

  const request: RequestInfo = new Request(
    `https://api.collegebasketballdata.com/rankings?season=${season}&pollType=ap`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${CBBD_API_KEY}`
      }
    }
  )

  const response = await fetch(request)
  if (!response.ok) {
    throw new Error(`CBBD Rankings fetch failed: ${response.status} ${response.statusText}`)
  }
  const rankings: ranking[] = await response.json()

  return rankings
}
