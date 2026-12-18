import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '../api/jdApi';

export const jdKeys = {
  all: ['jd'],
  options: () => [...jdKeys.all, 'options'],
  list: (status, page) => [...jdKeys.all, 'list', status ?? 'all', page ?? 1],
  detail: (id) => [...jdKeys.all, 'detail', id],
};

export function useJdFormOptions(enabled = true) {
  return useQuery({
    queryKey: jdKeys.options(),
    queryFn: api.getJdFormOptions,
    enabled,
  });
}

export function useJdRequests(status, page, enabled = true) {
  return useQuery({
    queryKey: jdKeys.list(status, page),
    queryFn: () => api.listJdRequests({ status, page, limit: 20 }),
    enabled,
  });
}

export function useJdRequest(id, enabled = true) {
  return useQuery({
    queryKey: jdKeys.detail(id),
    queryFn: () => api.getJdRequest(id),
    enabled: Boolean(id) && enabled,
  });
}

function useJdMutation(mutationFn) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => qc.invalidateQueries({ queryKey: jdKeys.all }),
  });
}

export function useCreateJdRequest() {
  return useJdMutation(api.createJdRequest);
}

export function useUpdateJdRequest() {
  return useJdMutation(({ id, payload }) => api.updateJdRequest(id, payload));
}

export function useSubmitJdRequest() {
  return useJdMutation(api.submitJdRequest);
}

export function useCancelJdRequest() {
  return useJdMutation(api.cancelJdRequest);
}

export function useFillJdRequest() {
  return useJdMutation(api.fillJdRequest);
}

export function useUploadJdCandidate() {
  return useJdMutation(({ id, payload }) => api.uploadJdCandidate(id, payload));
}

export function useShortlistJdCandidate() {
  return useJdMutation(({ requestId, candidateId, note }) =>
    api.shortlistJdCandidate(requestId, candidateId, note),
  );
}

export function useRejectJdCandidate() {
  return useJdMutation(({ requestId, candidateId, note }) =>
    api.rejectJdCandidate(requestId, candidateId, note),
  );
}

export function useScheduleJdMeeting() {
  return useJdMutation(({ requestId, candidateId, payload }) =>
    api.scheduleJdMeeting(requestId, candidateId, payload),
  );
}
