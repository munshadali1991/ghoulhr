import { useRef } from 'react';
import { Alert, Box, Button, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { PageCard } from '@/shared/components/ui/PageCard';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { AppSnackbar } from '@/shared/components/feedback/AppSnackbar';
import { useAppSnackbar } from '@/shared/hooks/useAppSnackbar';
import { JdRequestForm } from '../components/JdRequestForm';
import { useCreateJdRequest, useJdFormOptions } from '../hooks/useJdQueries';
import { toJdPayload } from '../jdFormSchema';

export function JdCreatePage() {
  const navigate = useNavigate();
  const options = useJdFormOptions();
  const create = useCreateJdRequest();
  const { snackbar, show, close } = useAppSnackbar();
  const submitRef = useRef(false);

  const onSubmit = async (values) => {
    const submit = submitRef.current;
    try {
      const created = await create.mutateAsync({
        ...toJdPayload(values),
        submit,
      });
      navigate(`/jd/${created.id}`);
    } catch (error) {
      show(error?.message || 'Could not save the job demand', 'error');
    }
  };

  return (
    <Box>
      <PageHeader
        title="New job demand"
        subtitle="A demand can be for a role that has no one in it yet, including a fresher opening."
      />
      <PageCard sx={{ p: 2, mt: 2 }}>
        {options.isError ? (
          <Alert severity="error">{options.error?.message || 'Could not load departments'}</Alert>
        ) : (
          <Stack spacing={2}>
            <JdRequestForm
              formId="jd-create-form"
              departments={options.data?.departments ?? []}
              designations={options.data?.designations ?? []}
              onSubmit={onSubmit}
            />
            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <Button
                type="submit"
                form="jd-create-form"
                disabled={create.isPending}
                onClick={() => {
                  submitRef.current = false;
                }}
              >
                Save draft
              </Button>
              <Button
                type="submit"
                form="jd-create-form"
                variant="contained"
                disabled={create.isPending}
                onClick={() => {
                  submitRef.current = true;
                }}
              >
                Submit to HR
              </Button>
            </Stack>
          </Stack>
        )}
      </PageCard>
      <AppSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={close}
      />
    </Box>
  );
}
