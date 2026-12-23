import { skipToken, useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query'
import type { pollRow } from '../../../shared/types'

export function useActiveSeason(): UseQueryResult<number> {
  return useQuery({ queryKey: ['activeSeason'], queryFn: () => window.api.getActiveSeason() })
}

export function useSeasonOptions(): UseQueryResult<number[]> {
  return useQuery({
    queryKey: ['rankings', 'seasons'],
    queryFn: () => window.api.getSeasonOptions()
  })
}

export function useRankings(season: number | undefined): UseQueryResult<pollRow[]> {
  return useQuery({
    queryKey: ['rankings', season],
    queryFn: season === undefined ? skipToken : () => window.api.getRankings(season)
  })
}

export function useRefreshRankings(): UseMutationResult<number, Error, number> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (season: number) => window.api.refreshRankings(season),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['rankings'] })
  })
}
