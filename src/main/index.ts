import { app, shell, BrowserWindow, ipcMain, nativeTheme, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import iconDark from '../../resources/icon-dark.png?asset'
import { importRankings } from './importers/rankingsImport'
import { getPolls, getSeasonOptions, saveRankings } from './db/repositories/rankings'

import { importTeams } from './importers/teamsImport'
import { addMissingTeams, countTeams, saveTeams } from './db/repositories/teams'
import { openDatabase, closeDatabase } from './db/connection'
import { getActiveSeasonId } from './db/repositories/seasons'
import { ensureTeamSeason, updateTeamSeason } from './db/repositories/teamSeasons'
import { teamSeasonInput } from '../shared/types'

function createWindow(): void {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { iconDark } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    },
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#212631' : '#ffffff'
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  try {
    openDatabase()
  } catch (error) {
    dialog.showErrorBox('Madness-Monitor could not open its database: ', String(error))
    app.quit()
    return
  }

  let teamsReady: Promise<void> = Promise.resolve()
  if (countTeams() === 0) {
    teamsReady = importTeams()
      .then((teams) => {
        console.log(`[db] first-run team import: ${saveTeams(teams)} teams`)
        ensureTeamSeason(getActiveSeasonId()) // call #2: teams were just saved
      })
      .catch((error) => console.error(`[db] teams import failed: ${error}`))
  } else {
    ensureTeamSeason(getActiveSeasonId()) // call #1: teams already exist
  }

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  ipcMain.handle('seasons:active', () => getActiveSeasonId())
  ipcMain.handle('rankings:seasons', () => getSeasonOptions())
  const downloadPolls = async (season: number): Promise<number> => {
    await teamsReady
    const rows = await importRankings(season)
    if (rows.length === 0) throw new Error(`CBBD returned no polls for ${season}`)
    if (countTeams() === 0) throw new Error('Teams have not been imported yet')
    const added = addMissingTeams(rows)
    if (added > 0) console.log(`[db] added ${added} teams from ${season} polls`)
    const saved = saveRankings(rows)
    console.log(`[db] saved ${saved} poll rows for ${season}`)
    return saved
  }

  ipcMain.handle('rankings:refresh', (_event, season: number) => downloadPolls(season))
  ipcMain.handle('rankings:get', async (_event, season: number) => {
    if (getPolls(season).length === 0) await downloadPolls(season)
    return getPolls(season)
  })

  //teams import
  ipcMain.handle('teams:refresh', async (): Promise<number> => {
    const teams = await importTeams()
    if (teams.length === 0) {
      throw new Error('CBBD returned no teams')
    }
    const saved = saveTeams(teams)

    ensureTeamSeason(getActiveSeasonId())

    console.log(`[db] saved ${saved} teams`)

    return saved
  })

  ipcMain.handle('teamSeasons:update', (_event, input: teamSeasonInput) => updateTeamSeason(input))

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.

app.on('will-quit', () => {
  closeDatabase()
})
