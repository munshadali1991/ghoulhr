import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { PageCard } from '@/shared/components/ui/PageCard';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { AppSnackbar } from '@/shared/components/feedback/AppSnackbar';
import { useAppSnackbar } from '@/shared/hooks/useAppSnackbar';
import { CandidateNoteDialog } from '../components/CandidateNoteDialog';
import { JdRequestForm } from '../components/JdRequestForm';
import { ResumePreviewDialog } from '../components/ResumePreviewDialog';
import { ScheduleMeetingDialog } from '../components/ScheduleMeetingDialog';
import {
  useCancelJdRequest,
  useFillJdRequest,
  useJdFormOptions,
  useJdRequest,
  useRejectJdCandidate,
  useScheduleJdMeeting,
  useShortlistJdCandidate,
  useSubmitJdRequest,
  useUpdateJdRequest,
  useUploadJdCandidate,
} from '../hooks/useJdQueries';
import { toJdPayload } from '../jdFormSchema';

const CANDIDATE_STATUS_COLOR = {
  UPLOADED: 'default',
  SHORTLISTED: 'success',
  MEETING_SCHEDULED: 'info',
  REJECTED: 'error',
};

const REQUEST_STATUS_COLOR = {
  DRAFT: 'default',
  OPEN: 'info',
  FILLED: 'success',
  CANCELLED: 'warning',
};

function emailMessage(result, fallback) {
  if (result?.emailSent) return fallback;
  return `${fallback} Email was not sent. Check the mail configuration.`;
}

/**
 * @param {{ label: string, value: string }} props
 */
function Field({ label, value }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" display="block">
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={600} sx={{ wordBreak: 'break-word' }}>
        {value}
      </Typography>
    </Box>
  );
}

/**
 * @param {string | null | undefined} text
 * @returns {string[]}
 */
function splitSkills(text) {
  if (!text) return [];
  return text
    .split(/[\n,]+/)
    .map((skill) => skill.trim())
    .filter(Boolean);
}

export function JdDetailPage() {
  const { id } = useParams();
  const detail = useJdRequest(id);
  const options = useJdFormOptions(Boolean(detail.data?.permissions?.canEdit));
  const update = useUpdateJdRequest();
  const submit = useSubmitJdRequest();
  const cancel = useCancelJdRequest();
  const fill = useFillJdRequest();
  const upload = useUploadJdCandidate();
  const shortlist = useShortlistJdCandidate();
  const reject = useRejectJdCandidate();
  const meeting = useScheduleJdMeeting();
  const { snackbar, show, close } = useAppSnackbar();

  const [resumeForm, setResumeForm] = useState({ name: '', email: '', file: null });
  const [noteAction, setNoteAction] = useState(null);
  const [meetingCandidate, setMeetingCandidate] = useState(null);
  const [resumeCandidate, setResumeCandidate] = useState(null);

  const request = detail.data;
  const permissions = request?.permissions ?? {};
  const skills = splitSkills(request?.skillsText);
  const busy =
    update.isPending ||
    submit.isPending ||
    cancel.isPending ||
    fill.isPending ||
    upload.isPending ||
    shortlist.isPending ||
    reject.isPending ||
    meeting.isPending;

  const run = async (work, success) => {
    try {
      const result = await work();
      show(typeof success === 'function' ? success(result) : success, 'success');
    } catch (error) {
      show(error?.message || 'Request failed', 'error');
    }
  };

  const onUpload = async (event) => {
    event.preventDefault();
    if (!resumeForm.file) {
      show('Choose a PDF, DOC, or DOCX resume', 'error');
      return;
    }
    await run(
      () => upload.mutateAsync({ id, payload: resumeForm }),
      'Resume uploaded',
    );
    setResumeForm({ name: '', email: '', file: null });
    event.target.reset?.();
  };

  const confirmNote = async (note) => {
    if (!noteAction) return;
    const candidateId = noteAction.candidateId;
    const action = noteAction.type;
    setNoteAction(null);
    await run(
      () =>
        action === 'shortlist'
          ? shortlist.mutateAsync({ requestId: id, candidateId, note })
          : reject.mutateAsync({ requestId: id, candidateId, note }),
      (result) =>
        emailMessage(
          result,
          action === 'shortlist'
            ? 'Candidate shortlisted. Email sent to the candidate, manager, and HR.'
            : 'Candidate rejected. Email sent to the candidate, manager, and HR.',
        ),
    );
  };

  const confirmMeeting = async (payload) => {
    const candidateId = meetingCandidate?.id;
    setMeetingCandidate(null);
    if (!candidateId) return;
    await run(
      () => meeting.mutateAsync({ requestId: id, candidateId, payload }),
      (result) =>
        emailMessage(
          result,
          'Meeting scheduled. Email sent to the candidate, manager, and HR.',
        ),
    );
  };

  const openResume = (candidate) => {
    setResumeCandidate(candidate);
  };

  return (
    <Box>
      <PageHeader
        title={request?.title || 'Job demand'}
        secondaryActions={
          <Button component={RouterLink} to="/jd">
            Back
          </Button>
        }
      >
        {request ? (
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
            sx={{ mt: 0.75 }}
          >
            <Chip
              size="small"
              label={String(request.status).replaceAll('_', ' ')}
              color={REQUEST_STATUS_COLOR[request.status] || 'default'}
            />
            <Typography variant="body2" color="text.secondary">
              {request.headcount} {request.headcount === 1 ? 'person' : 'people'}
            </Typography>
          </Stack>
        ) : null}
      </PageHeader>

      {detail.isLoading ? <Typography sx={{ mt: 2 }}>Loading…</Typography> : null}
      {detail.isError ? (
        <Alert sx={{ mt: 2 }} severity="error">
          {detail.error?.message || 'Could not load this job demand'}
        </Alert>
      ) : null}

      {request ? (
        <Stack spacing={2} sx={{ mt: 2 }}>
          <PageCard sx={{ p: { xs: 2, sm: 2.5 } }}>
            {permissions.canEdit ? (
              <Stack spacing={2}>
                <JdRequestForm
                  formId="jd-edit-form"
                  initialValues={request}
                  departments={options.data?.departments ?? []}
                  designations={options.data?.designations ?? []}
                  onSubmit={(values) =>
                    run(
                      () => update.mutateAsync({ id, payload: toJdPayload(values) }),
                      'Draft saved',
                    )
                  }
                />
                <Stack direction="row" spacing={1} justifyContent="flex-end">
                  <Button type="submit" form="jd-edit-form" disabled={busy}>
                    Save draft
                  </Button>
                  {permissions.canSubmit ? (
                    <Button
                      variant="contained"
                      disabled={busy}
                      onClick={() => run(() => submit.mutateAsync(id), 'Submitted to HR')}
                    >
                      Submit to HR
                    </Button>
                  ) : null}
                </Stack>
              </Stack>
            ) : (
              <Stack spacing={2.5} divider={<Divider flexItem />}>
                <Box>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    Position
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                      gap: 1.5,
                    }}
                  >
                    <Field label="Department" value={request.departmentName || '—'} />
                    <Field
                      label="Position"
                      value={request.designationName || 'No designation'}
                    />
                    <Field
                      label="Experience"
                      value={
                        request.experienceLevel === 'FRESHER'
                          ? 'Fresher'
                          : `${request.minYears} years minimum`
                      }
                    />
                    <Field
                      label="Raised by"
                      value={request.requesterName || 'a manager'}
                    />
                    <Field
                      label="Headcount"
                      value={`${request.headcount} ${request.headcount === 1 ? 'person' : 'people'}`}
                    />
                  </Box>
                </Box>
                <Box>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    Responsibilities
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {request.responsibilities?.trim() || '—'}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    Skills
                  </Typography>
                  {skills.length > 0 ? (
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                      {skills.map((skill) => (
                        <Chip key={skill} size="small" variant="outlined" label={skill} />
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No skills listed
                    </Typography>
                  )}
                </Box>
              </Stack>
            )}
            <Stack direction="row" spacing={1} sx={{ mt: 2.5 }}>
              {permissions.canCancel ? (
                <Button color="inherit" disabled={busy} onClick={() => run(() => cancel.mutateAsync(id), 'Demand cancelled')}>
                  Cancel demand
                </Button>
              ) : null}
              {permissions.canFill ? (
                <Button disabled={busy} onClick={() => run(() => fill.mutateAsync(id), 'Demand marked filled')}>
                  Mark filled
                </Button>
              ) : null}
            </Stack>
          </PageCard>

          <PageCard sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Candidates
            </Typography>
            {permissions.canUpload ? (
              <Stack
                component="form"
                direction={{ xs: 'column', md: 'row' }}
                spacing={1}
                sx={{ mb: 2 }}
                onSubmit={onUpload}
              >
                <TextField
                  label="Candidate name"
                  value={resumeForm.name}
                  onChange={(event) =>
                    setResumeForm((current) => ({ ...current, name: event.target.value }))
                  }
                  required
                  size="small"
                />
                <TextField
                  label="Candidate email"
                  type="email"
                  value={resumeForm.email}
                  onChange={(event) =>
                    setResumeForm((current) => ({ ...current, email: event.target.value }))
                  }
                  required
                  size="small"
                />
                <Button variant="outlined" component="label">
                  {resumeForm.file ? resumeForm.file.name : 'Choose resume'}
                  <input
                    hidden
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={(event) =>
                      setResumeForm((current) => ({
                        ...current,
                        file: event.target.files?.[0] ?? null,
                      }))
                    }
                  />
                </Button>
                <Button type="submit" variant="contained" disabled={busy}>
                  Upload
                </Button>
              </Stack>
            ) : null}

            {(request.candidates ?? []).length === 0 ? (
              <Typography color="text.secondary">No resumes uploaded yet.</Typography>
            ) : (
              (request.candidates ?? []).map((candidate) => (
                <Stack
                  key={candidate.id}
                  spacing={1}
                  sx={{ py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}
                >
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography fontWeight={600}>{candidate.name}</Typography>
                    <Chip
                      size="small"
                      label={candidate.status.replaceAll('_', ' ')}
                      color={CANDIDATE_STATUS_COLOR[candidate.status] || 'default'}
                    />
                  </Stack>
                  <Typography variant="body2" color="text.secondary">
                    {candidate.email} · {candidate.originalFileName}
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Button size="small" onClick={() => openResume(candidate)}>
                      Resume
                    </Button>
                    {permissions.canAct && candidate.status !== 'REJECTED' ? (
                      <>
                        {candidate.status !== 'SHORTLISTED' ? (
                          <Button
                            size="small"
                            onClick={() =>
                              setNoteAction({ type: 'shortlist', candidateId: candidate.id })
                            }
                          >
                            Shortlist
                          </Button>
                        ) : null}
                        <Button
                          size="small"
                          onClick={() => setMeetingCandidate(candidate)}
                        >
                          Schedule meeting
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          onClick={() =>
                            setNoteAction({ type: 'reject', candidateId: candidate.id })
                          }
                        >
                          Reject
                        </Button>
                      </>
                    ) : null}
                  </Stack>
                </Stack>
              ))
            )}
          </PageCard>
        </Stack>
      ) : null}

      <CandidateNoteDialog
        key={noteAction ? `${noteAction.type}:${noteAction.candidateId}` : 'note-closed'}
        open={Boolean(noteAction)}
        title={noteAction?.type === 'reject' ? 'Reject candidate' : 'Shortlist candidate'}
        confirmLabel={noteAction?.type === 'reject' ? 'Reject and email' : 'Shortlist and email'}
        pending={busy}
        onClose={() => setNoteAction(null)}
        onConfirm={confirmNote}
      />
      <ScheduleMeetingDialog
        key={meetingCandidate?.id ?? 'meeting-closed'}
        open={Boolean(meetingCandidate)}
        pending={busy}
        onClose={() => setMeetingCandidate(null)}
        onConfirm={confirmMeeting}
      />
      <ResumePreviewDialog
        open={Boolean(resumeCandidate)}
        requestId={id}
        candidateId={resumeCandidate?.id ?? null}
        fileNameHint={resumeCandidate?.originalFileName}
        onClose={() => setResumeCandidate(null)}
      />
      <AppSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={close}
      />
    </Box>
  );
}
