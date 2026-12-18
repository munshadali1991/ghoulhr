import { useEffect, useRef } from 'react';
import {
  Avatar,
  Box,
  CircularProgress,
  LinearProgress,
  Stack,
  TablePagination,
  Typography,
} from '@mui/material';
import { MobileDataCard } from '@/shared/components/data/MobileDataCard';
import { useIsMobileLayout } from '@/shared/hooks/useIsMobileLayout';
import { PeopleEmptyState } from './PeopleEmptyState';

const ROWS_PER_PAGE_OPTIONS = [10, 20, 50];

function PersonAvatar({ name, src, size = 36 }) {
  const initials = (name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
  return (
    <Avatar
      src={src || undefined}
      alt={name || ''}
      sx={{ width: size, height: size, fontSize: size < 36 ? 12 : 14 }}
    >
      {initials}
    </Avatar>
  );
}

function statusMeta(status) {
  const active = status === 'ACTIVE';
  const inactive = status === 'INACTIVE' || status === 'TERMINATED';
  const color = active ? 'success.main' : inactive ? 'error.main' : 'warning.main';
  const label =
    status === 'PENDING_ACTIVATION'
      ? 'Pending'
      : status
        ? status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, ' ')
        : '—';
  return { color, label };
}

function StatusCell({ status }) {
  const { color, label } = statusMeta(status);
  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          bgcolor: color,
          flexShrink: 0,
        }}
      />
      <Typography variant="body2">{label}</Typography>
    </Stack>
  );
}

/**
 * @param {{
 *   items: Array<Record<string, unknown>>,
 *   total: number,
 *   page: number,
 *   limit: number,
 *   loading?: boolean,
 *   selectedId?: string,
 *   emptyTitle: string,
 *   emptyDescription?: string,
 *   onPageChange: (pageZeroBased: number) => void,
 *   onRowsPerPageChange: (limit: number) => void,
 *   onSelect: (person: Record<string, unknown>) => void,
 *   onPrefetch?: (employeeId: string) => void,
 * }} props
 */
export function PeopleList({
  items,
  total,
  page,
  limit,
  loading,
  selectedId,
  emptyTitle,
  emptyDescription,
  onPageChange,
  onRowsPerPageChange,
  onSelect,
  onPrefetch,
}) {
  const isMobile = useIsMobileLayout();
  const pageIndex = Math.max(0, (page ?? 1) - 1);
  const selectedRowRef = useRef(null);

  useEffect(() => {
    selectedRowRef.current?.scrollIntoView({ block: 'nearest' });
  }, [selectedId]);

  if (loading && (!items || items.length === 0)) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!loading && (!items || items.length === 0)) {
    return <PeopleEmptyState title={emptyTitle} description={emptyDescription} />;
  }

  const footer = (
    <Stack
      direction="row"
      justifyContent="space-between"
      alignItems="center"
      flexWrap="wrap"
      useFlexGap
      sx={{
        px: 1,
        borderTop: '1px solid',
        borderColor: 'divider',
        flexShrink: 0,
        bgcolor: 'background.paper',
      }}
    >
      <Typography variant="caption" color="text.secondary" sx={{ pl: 0.5 }}>
        {total} {total === 1 ? 'person' : 'people'}
      </Typography>
      <TablePagination
        component="div"
        count={total}
        page={pageIndex}
        onPageChange={(_, next) => onPageChange(next)}
        rowsPerPage={limit}
        onRowsPerPageChange={(e) => onRowsPerPageChange(Number(e.target.value))}
        rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
        labelRowsPerPage="Rows"
        sx={{
          border: 0,
          '.MuiToolbar-root': { pl: 1, minHeight: 44, flexWrap: 'wrap' },
        }}
      />
    </Stack>
  );

  const refreshing = loading && items.length > 0 ? (
    <LinearProgress sx={{ height: 2, flexShrink: 0 }} />
  ) : null;

  if (isMobile) {
    return (
      <Stack spacing={1.5}>
        {refreshing}
        {items.map((person) => (
          <Box key={person.id} onPointerEnter={() => onPrefetch?.(person.id)}>
            <MobileDataCard
              onClick={() => onSelect(person)}
              fields={[
                {
                  label: 'Name',
                  value: (
                    <Stack direction="row" spacing={1} alignItems="center" justifyContent="flex-end">
                      <PersonAvatar name={person.name} src={person.profilePhotoPreviewUrl} />
                      <Typography variant="body2" fontWeight={600}>
                        {person.name}
                      </Typography>
                    </Stack>
                  ),
                },
                { label: 'Designation', value: person.designationName || '—' },
                { label: 'Department', value: person.departmentName || '—' },
                { label: 'Email', value: person.email || '—' },
                { label: 'Status', value: <StatusCell status={person.status} /> },
              ]}
            />
          </Box>
        ))}
        {footer}
      </Stack>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      {refreshing}
      <Box
        role="listbox"
        aria-label="People directory"
        sx={{ flex: 1, overflow: 'auto', minHeight: 0, overscrollBehavior: 'contain' }}
      >
        {items.map((person) => {
          const selected = person.id === selectedId;
          const { color, label } = statusMeta(person.status);
          const subtitle = [person.designationName, person.departmentName].filter(Boolean).join(' · ');
          return (
            <Box
              key={person.id}
              ref={selected ? selectedRowRef : undefined}
              role="option"
              aria-selected={selected}
              tabIndex={0}
              onClick={() => onSelect(person)}
              onMouseEnter={() => onPrefetch?.(person.id)}
              onFocus={() => onPrefetch?.(person.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelect(person);
                }
              }}
              sx={{
                display: 'flex',
                gap: 1.25,
                alignItems: 'center',
                px: 1.5,
                py: 1.25,
                cursor: 'pointer',
                borderLeft: '3px solid',
                borderLeftColor: selected ? 'primary.main' : 'transparent',
                borderBottom: '1px solid',
                borderBottomColor: 'divider',
                bgcolor: selected ? 'action.selected' : 'transparent',
                '&:hover': {
                  bgcolor: selected ? 'action.selected' : 'action.hover',
                },
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: 'primary.main',
                  outlineOffset: -2,
                },
              }}
            >
              <PersonAvatar name={person.name} src={person.profilePhotoPreviewUrl} />
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant="body2" fontWeight={600} noWrap title={person.name || ''}>
                  {person.name}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  noWrap
                  title={subtitle || ''}
                  display="block"
                >
                  {subtitle || '—'}
                </Typography>
              </Box>
              <Stack
                direction="row"
                spacing={0.75}
                alignItems="center"
                sx={{ flexShrink: 0, maxWidth: 88 }}
                title={label}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: color,
                    flexShrink: 0,
                  }}
                />
                <Typography variant="caption" noWrap>
                  {label}
                </Typography>
              </Stack>
            </Box>
          );
        })}
      </Box>
      {footer}
    </Box>
  );
}
