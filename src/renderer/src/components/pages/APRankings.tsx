import {
  CButton,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
  CTableBody,
  CTableDataCell,
  CTableRow,
  CTableHeaderCell,
  CTableHead,
  CTable
} from '@coreui/react'
import { CContainer } from '@coreui/react/dist/esm/components/grid/CContainer'
import { useState, useMemo } from 'react'
import {
  useActiveSeason,
  useRankings,
  useRefreshRankings,
  useSeasonOptions
} from '../../hooks/useRankings'

function weekLabel(week: number): string {
  return week === 1 ? 'Week 1 (Preseason)' : `Week ${week}`
}

function APRankings(): React.JSX.Element {
  const [pickedSeason, setPickedSeason] = useState<number | null>(null)
  const { data: activeSeason } = useActiveSeason()
  const selectedSeason = pickedSeason ?? activeSeason

  const { data: rankings = [], isFetching, error: loadError } = useRankings(selectedSeason)
  const { data: seasons = [] } = useSeasonOptions()
  const refresh = useRefreshRankings()

  const [selectedWeek, setSelectedWeek] = useState<number | null>(null)

  const weeks = Array.from(
    new Set(
      rankings
        .filter((ranking) => ranking.season_id === selectedSeason)
        .map((ranking) => ranking.week)
    )
  )

  const ranks = Array.from(
    new Set(
      rankings
        .filter((ranking) => ranking.season_id === selectedSeason)
        .map((ranking) => ranking.ranking)
        .filter((rank): rank is number => rank !== null)
    )
  ).sort((a, b) => a - b)

  const viewableRankings = useMemo(() => {
    return selectedWeek === null
      ? rankings.filter((r) => r.season_id === selectedSeason)
      : rankings.filter((r) => r.season_id === selectedSeason && r.week === selectedWeek)
  }, [rankings, selectedSeason, selectedWeek])

  const cells = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const r of viewableRankings) {
      if (r.ranking == null) continue

      const key = `${r.week}:${r.ranking}`
      const teams = map.get(key)
      if (teams) teams.push(r.team_name)
      else map.set(key, [r.team_name])
    }
    for (const teams of map.values()) teams.sort()

    return map
  }, [viewableRankings])

  return (
    <>
      <CContainer
        className="d-flex flex-column align-items-center justify-content-top"
        style={{ height: '100%' }}
      >
        <h1>AP Rankings</h1>
        <CContainer className="d-flex flex-row justify-content-center gap-5">
          <CDropdown direction="center">
            <CDropdownToggle>Season: {selectedSeason}</CDropdownToggle>
            <CDropdownMenu style={{ maxHeight: '200px', overflowY: 'auto' }}>
              {seasons.map((season) => (
                <CDropdownItem
                  key={season}
                  onClick={() => {
                    setPickedSeason(season)
                    setSelectedWeek(null)
                  }}
                >
                  {season}
                </CDropdownItem>
              ))}
            </CDropdownMenu>
          </CDropdown>
          <CDropdown direction="center">
            <CDropdownToggle>
              {selectedWeek === null ? 'All Weeks' : weekLabel(selectedWeek)}
            </CDropdownToggle>
            <CDropdownMenu style={{ maxHeight: '200px', overflowY: 'auto' }}>
              <CDropdownItem key="All-Weeks" onClick={() => setSelectedWeek(null)}>
                All Weeks
              </CDropdownItem>
              {selectedSeason
                ? weeks.map((week) => (
                    <CDropdownItem key={week} onClick={() => setSelectedWeek(week)}>
                      {weekLabel(week)}
                    </CDropdownItem>
                  ))
                : null}
            </CDropdownMenu>
          </CDropdown>
          <CButton
            disabled={refresh.isPending || selectedSeason === undefined}
            onClick={() => selectedSeason !== undefined && refresh.mutate(selectedSeason)}
          >
            {refresh.isPending ? 'Refreshing...' : 'Refresh polls'}
          </CButton>
        </CContainer>
        {refresh.isError && <p>{refresh.error.message}</p>}
        {rankings.length === 0 && (
          <p>{isFetching ? 'Loading polls...' : (loadError?.message ?? 'No polls found')}</p>
        )}{' '}
        <CContainer>
          <CTable>
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell>Ranking</CTableHeaderCell>
                {selectedWeek != null ? (
                  <CTableHeaderCell>{weekLabel(selectedWeek)}</CTableHeaderCell>
                ) : (
                  weeks.map((week) => (
                    <CTableHeaderCell key={week}>{weekLabel(week)}</CTableHeaderCell>
                  ))
                )}
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {ranks.map((rank) => (
                <CTableRow key={rank}>
                  <CTableDataCell>{rank}</CTableDataCell>
                  {selectedWeek === null ? (
                    weeks.map((week) => {
                      const teams = cells.get(`${week}:${rank}`) ?? []
                      return (
                        <CTableDataCell key={week}>
                          {teams.map((team) => (
                            <div key={team + ' ' + week + selectedSeason}>{team}</div>
                          ))}
                        </CTableDataCell>
                      )
                    })
                  ) : (
                    <CTableDataCell key={selectedWeek}>
                      {(cells.get(`${selectedWeek}:${rank}`) ?? []).map((team) => (
                        <div key={team + ' ' + selectedWeek + selectedSeason}>{team}</div>
                      ))}
                    </CTableDataCell>
                  )}
                </CTableRow>
              ))}
            </CTableBody>
          </CTable>
        </CContainer>
      </CContainer>
    </>
  )
}

export default APRankings
