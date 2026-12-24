import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { pollRow, teamSeasonInput } from '../shared/types'

// Custom APIs for renderer
const api = {
  getActiveSeason: (): Promise<number> => ipcRenderer.invoke('seasons:active'),
  getSeasonOptions: (): Promise<number[]> => ipcRenderer.invoke('rankings:seasons'),
  getRankings: (season: number): Promise<pollRow[]> => ipcRenderer.invoke('rankings:get', season),
  refreshTeams: (): Promise<number> => ipcRenderer.invoke('teams:refresh'),
  refreshRankings: (season: number): Promise<number> =>
    ipcRenderer.invoke('rankings:refresh', season),
  updateTeamSeason: (input: teamSeasonInput) => ipcRenderer.invoke('teamSeasons:update', input)
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
