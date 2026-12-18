import { useState } from 'react';
import { Alert, Box, Button, Chip, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { PageCard } from '@/shared/components/ui/PageCard';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { useAuthorization } from '@/features/auth/hooks/useAuthorization';
import { useJdRequests } from '../hooks/useJdQueries';

const STATUS_COLOR = {
  DRAFT: 'default',
  OPEN: 'info',
  FILLED: 'success',
  CANCELLED: 'default',
};

export function JdListPage() {
  const { can } = useAuthorization();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error } = useJdRequests(status, page);
  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const limit = data?.limit ?? 20;
  const canCreate = can('jd.requests:apply');

  return (
    <Box>
      <PageHeader
        title="Job Demand"
        subtitle="Request people for your team. HR uploads resumes against an open demand."
        primaryAction={
          canCreate ? (
            <Button variant="contained" component={RouterLink} to="/jd/new">
              New demand
            </Button>
          ) : null
        }
      />
      <PageCard sx={{ p: 2, mt: 2 }}>
        <Stack spacing={2}>
          <TextField
            select
            size="small"
            label="Status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            sx={{ maxWidth: 240 }}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="DRAFT">Draft</MenuItem>
            <MenuItem value="OPEN">Open</MenuItem>
            <MenuItem value="FILLED">Filled</MenuItem>
            <MenuItem value="CANCELLED">Cancelled</MenuItem>
          </TextField>

          {isLoading ? <Typography>Loading job demands…</Typography> : null}
          {isError ? <Alert severity="error">{error?.message || 'Could not load job demands'}</Alert> : null}
          {!isLoading && !isError && items.length === 0 ? (
            <Typography color="text.secondary">No job demands yet.</Typography>
          ) : null}

          {items.map((item) => (
            <Stack
              key={item.id}
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              justifyContent="space-between"
              alignItems={{ sm: 'center' }}
              sx={{ borderBottom: '1px solid', borderColor: 'divider', py: 1.5 }}
            >
              <Box>
                <Typography fontWeight={600}>{item.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {item.departmentName || 'Department'} · {item.headcount} needed ·{' '}
                  {item.experienceLevel === 'FRESHER' ? 'Fresher' : `${item.minYears} years`} ·{' '}
                  {item.candidateCount} resumes
                  {item.requesterName ? ` · ${item.requesterName}` : ''}
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip size="small" label={item.status} color={STATUS_COLOR[item.status] || 'default'} />
                <Button component={RouterLink} to={`/jd/${item.id}`} size="small">
                  Open
                </Button>
              </Stack>
            </Stack>
          ))}

          {total > limit ? (
            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <Button disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
                Previous
              </Button>
              <Button
                disabled={page * limit >= total}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </Button>
            </Stack>
          ) : null}
        </Stack>
      </PageCard>
    </Box>
  );
}
