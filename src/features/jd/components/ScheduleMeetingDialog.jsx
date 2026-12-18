import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';

const EMPTY = { startsAt: '', endsAt: '', place: '', note: '' };

export function ScheduleMeetingDialog({ open, onClose, onConfirm, pending }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const submit = () => {
    if (!form.startsAt || !form.endsAt || form.place.trim().length < 3) {
      setError('Add a start, an end, and a link or location.');
      return;
    }
    const startsAt = new Date(form.startsAt);
    const endsAt = new Date(form.endsAt);
    if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime()) || endsAt <= startsAt) {
      setError('The meeting end must be after the start.');
      return;
    }
    setError('');
    onConfirm({
      startsAt: startsAt.toISOString(),
      endsAt: endsAt.toISOString(),
      place: form.place.trim(),
      note: form.note.trim() || undefined,
    });
  };

  return (
    <Dialog open={open} onClose={pending ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Schedule meeting</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Starts"
            type="datetime-local"
            value={form.startsAt}
            onChange={update('startsAt')}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <TextField
            label="Ends"
            type="datetime-local"
            value={form.endsAt}
            onChange={update('endsAt')}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <TextField
            label="Video link or location"
            value={form.place}
            onChange={update('place')}
            fullWidth
            inputProps={{ maxLength: 500 }}
          />
          <TextField
            label="Note"
            value={form.note}
            onChange={update('note')}
            fullWidth
            multiline
            minRows={2}
            inputProps={{ maxLength: 2000 }}
          />
          {error ? (
            <Typography variant="body2" color="error">
              {error}
            </Typography>
          ) : null}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={pending}>
          Cancel
        </Button>
        <Button variant="contained" disabled={pending} onClick={submit}>
          Send meeting email
        </Button>
      </DialogActions>
    </Dialog>
  );
}
