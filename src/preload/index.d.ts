import { ElectronAPI } from '@electron-toolkit/preload'
import type { pollRow } from '../shared/types'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      getActiveSeason: () => Promise<number>
      getSeasonOptions: () => Promise<number[]>
      getRankings: (season: number) => Promise<pollRow[]>
      refreshTeams: () => Promise<number>
      refreshRankings: (season: number) => Promise<number>
    }
  }
}
