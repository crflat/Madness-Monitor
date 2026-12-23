import Home from './components/pages/Home'
import APRankings from './components/pages/APRankings'
import RankingsChart from './components/pages/RankingsChart'
import Scorecards from './components/pages/Scorecards'
import Tournaments from './components/pages/Tournaments'
import { useState, useEffect } from 'react'
import { useActiveSeason, useRefreshRankings } from './hooks/useRankings'
import { CContainer, CNavbar, CNavbarNav, CNavItem, CNavLink, CButton } from '@coreui/react'
import { useTheme } from './hooks/useTheme'

const PAGES = {
  home: <Home></Home>,
  aprankings: <APRankings></APRankings>,
  rankingschart: <RankingsChart></RankingsChart>,
  scorecards: <Scorecards></Scorecards>,
  tournaments: <Tournaments></Tournaments>
}

function App(): React.JSX.Element {
  const [currentPage, setCurrentPage] = useState('home')
  const { theme, isDarkMode, toggleTheme } = useTheme()

  const { data: activeSeason } = useActiveSeason()
  const { mutate: refreshPolls } = useRefreshRankings()

  useEffect(() => {
    if (activeSeason === undefined) return
    refreshPolls(activeSeason, { onError: (err) => console.error('Launch refresh error: ', err) })
  }, [activeSeason, refreshPolls])

  return (
    <>
      <CNavbar className="app-navbar" colorScheme={theme} expand>
        <CContainer fluid>
          <CNavbarNav>
            <CNavItem>
              <CNavLink onClick={() => setCurrentPage('home')} active={currentPage === 'home'}>
                Home
              </CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink
                onClick={() => setCurrentPage('aprankings')}
                active={currentPage === 'aprankings'}
              >
                AP Rankings
              </CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink
                onClick={() => setCurrentPage('rankingschart')}
                active={currentPage === 'rankingschart'}
              >
                Rankings Chart
              </CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink
                onClick={() => setCurrentPage('scorecards')}
                active={currentPage === 'scorecards'}
              >
                Scorecards
              </CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink
                onClick={() => setCurrentPage('tournaments')}
                active={currentPage === 'tournaments'}
              >
                Tournaments
              </CNavLink>
            </CNavItem>
          </CNavbarNav>
          <CButton
            className="ms-auto"
            color="secondary"
            variant="ghost"
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            aria-pressed={isDarkMode}
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <span aria-hidden="true">{isDarkMode ? '☀' : '☾'}</span>
          </CButton>
        </CContainer>
      </CNavbar>
      <main className="app-content">{PAGES[currentPage]}</main>
    </>
  )
}

export default App
