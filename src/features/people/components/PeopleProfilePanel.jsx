import {
  Alert,
  Avatar,
  Box,
  CircularProgress,
  Link,
  Stack,
  Typography,
} from '@mui/material';
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded';
import ApartmentRoundedIcon from '@mui/icons-material/ApartmentRounded';
import { usePersonDetail } from '../hooks/usePeopleQueries';
import { PeopleEmptyState } from './PeopleEmptyState';

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function Field({ label, children }) {
  return (
    <Box sx={{ mb: 2 }}>
      <Typography
        variant="caption"
        color="text.secondary"
        display="block"
        sx={{ mb: 0.5 }}
      >
        {label}
      </Typography>
      <Box sx={{ typography: 'body2', fontWeight: 600, color: 'text.primary', wordBreak: 'break-word' }}>
        {children ?? '—'}
      </Box>
    </Box>
  );
}

function statusLabel(status) {
  if (!status) return '—';
  if (status === 'PENDING_ACTIVATION') return 'Pending activation';
  return status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, ' ');
}

function initialsFromName(name) {
  return (name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

/**
 * In-page profile for the People directory. Renders an empty prompt when no
 * person is selected so the list stays usable beside it.
 *
 * @param {{
 *   employeeId: string | null | undefined,
 *   onOpenPerson: (employeeId: string) => void,
 * }} props
 */
export function PeopleProfilePanel({ employeeId, onOpenPerson }) {
  const detailQuery = usePersonDetail(employeeId, Boolean(employeeId));
  const person = detailQuery.data;
  const errorStatus = detailQuery.error?.status;

  let body = null;

  if (!employeeId) {
    body = (
      <PeopleEmptyState
        title="Select a person"
        description="Choose someone from the directory to view their profile."
      />
    );
  } else if (detailQuery.isLoading) {
    body = (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  } else if (detailQuery.error) {
    const message =
      errorStatus === 404 || errorStatus === 403
        ? 'You don’t have access to this profile, or it no longer exists.'
        : detailQuery.error.message || 'Failed to load profile. Please try again.';
    body = <Alert severity="error">{message}</Alert>;
  } else if (!person) {
    body = <Alert severity="warning">Profile not found.</Alert>;
  } else {
    body = (
      <Box sx={{ containerType: 'inline-size' }}>
        <Stack direction="row" spacing={2} alignItems="center" sx={{ minWidth: 0, mb: 3 }}>
          <Avatar
            src={person.profilePhotoPreviewUrl || undefined}
            alt={person.name}
            sx={{ width: 64, height: 64, fontSize: 24 }}
          >
            {initialsFromName(person.name)}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" fontWeight={700}>
              {person.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {person.designationName || 'No designation'}
            </Typography>
          </Box>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            columnGap: 4,
            '@container (min-width: 520px)': {
              gridTemplateColumns: '1fr 1fr',
            },
          }}
        >
          <Box>
            <Stack spacing={1} sx={{ mb: 2.5 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <WorkOutlineRoundedIcon fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary">
                  {person.designationName || '—'}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <ApartmentRoundedIcon fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary">
                  {person.departmentName || '—'}
                </Typography>
              </Stack>
            </Stack>

            <Field label="Email address">
              {person.email ? (
                <Link href={`mailto:${person.email}`} underline="hover" fontWeight={600}>
                  {person.email}
                </Link>
              ) : (
                '—'
              )}
            </Field>
            <Field label="Home address">{person.address || '—'}</Field>
            <Field label="Phone number">{person.phoneNumber || '—'}</Field>
          </Box>

          <Box>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
              Manager
            </Typography>
            {person.manager?.id ? (
              <Box sx={{ mb: 3 }}>
                <Link
                  component="button"
                  variant="body2"
                  underline="hover"
                  fontWeight={600}
                  onClick={() => onOpenPerson(person.manager.id)}
                  sx={{
                    cursor: 'pointer',
                    border: 0,
                    bgcolor: 'transparent',
                    p: 0,
                    textAlign: 'left',
                    display: 'block',
                  }}
                >
                  {person.manager.name}
                </Link>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {person.manager.designationName || '—'}
                </Typography>
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                No manager assigned
              </Typography>
            )}

            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
              Employment
            </Typography>
            <Field label="Employee code">{person.employeeCode || '—'}</Field>
            <Field label="Date of joining">{formatDate(person.dateOfJoining)}</Field>
            <Field label="Status">{statusLabel(person.status)}</Field>
          </Box>
        </Box>
      </Box>
    );
  }

  const centered = !employeeId || !person || detailQuery.isLoading || Boolean(detailQuery.error);

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: centered ? 'center' : 'flex-start',
      }}
    >
      {body}
    </Box>
  );
}
