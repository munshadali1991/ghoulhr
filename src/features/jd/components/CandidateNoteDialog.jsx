import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import { useState } from 'react';

export function CandidateNoteDialog({
  open,
  title,
  confirmLabel,
  onClose,
  onConfirm,
  pending,
}) {
  const [note, setNote] = useState('');

  return (
    <Dialog open={open} onClose={pending ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <TextField
          label="Note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          fullWidth
          multiline
          minRows={3}
          margin="normal"
          inputProps={{ maxLength: 2000 }}
          helperText="Optional. Included in the email to the candidate, manager, and HR."
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={pending}>
          Cancel
        </Button>
        <Button variant="contained" disabled={pending} onClick={() => onConfirm(note.trim())}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
