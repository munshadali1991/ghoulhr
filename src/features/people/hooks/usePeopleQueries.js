import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '../api/peopleApi';

/** Keep a profile warm so moving between people does not refetch immediately. */
const PERSON_DETAIL_STALE_TIME = 60 * 1000;

export const peopleKeys = {
  all: ['people'],
  list: (params) => [...peopleKeys.all, 'list', params],
  detail: (id) => [...peopleKeys.all, 'detail', id],
  filterOptions: () => [...peopleKeys.all, 'filter-options'],
};

/**
 * @param {{
 *   view: 'everyone' | 'team',
 *   page: number,
 *   limit: number,
 *   search?: string,
 *   departmentId?: string,
 *   designationId?: string,
 *   status?: string,
 *   includeAllStatuses?: boolean,
 * }} params
 * @param {boolean} [enabled=true]
 */
export function usePeopleList(params, enabled = true) {
  return useQuery({
    queryKey: peopleKeys.list(params),
    queryFn: () => api.listPeople(params),
    enabled: Boolean(params?.view) && enabled,
    placeholderData: (previous) => previous,
  });
}

/**
 * @param {string | undefined | null} employeeId
 * @param {boolean} [enabled=true]
 */
export function usePersonDetail(employeeId, enabled = true) {
  return useQuery({
    queryKey: peopleKeys.detail(employeeId),
    queryFn: () => api.getPersonById(employeeId),
    enabled: Boolean(employeeId) && enabled,
    staleTime: PERSON_DETAIL_STALE_TIME,
  });
}

/** Warm the profile cache on hover so the pane opens without a spinner. */
export function usePrefetchPersonDetail() {
  const queryClient = useQueryClient();
  return useCallback(
    (employeeId) => {
      if (!employeeId) return;
      void queryClient.prefetchQuery({
        queryKey: peopleKeys.detail(employeeId),
        queryFn: () => api.getPersonById(employeeId),
        staleTime: PERSON_DETAIL_STALE_TIME,
      });
    },
    [queryClient],
  );
}

/**
 * @param {boolean} [enabled=true]
 */
export function usePeopleFilterOptions(enabled = true) {
  return useQuery({
    queryKey: peopleKeys.filterOptions(),
    queryFn: api.getPeopleFilterOptions,
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}
