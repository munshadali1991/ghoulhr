import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MenuItem, Stack, TextField } from '@mui/material';
import { jdRequestSchema } from '../jdFormSchema';

export function JdRequestForm({
  formId,
  initialValues,
  departments,
  designations,
  onSubmit,
}) {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(jdRequestSchema),
    defaultValues: {
      title: initialValues?.title ?? '',
      departmentId: initialValues?.departmentId ?? '',
      designationId: initialValues?.designationId ?? '',
      headcount: initialValues?.headcount ?? 1,
      experienceLevel: initialValues?.experienceLevel ?? 'EXPERIENCED',
      minYears: initialValues?.minYears ?? 0,
      responsibilities: initialValues?.responsibilities ?? '',
      skillsText: initialValues?.skillsText ?? '',
    },
  });

  return (
    <Stack
      id={formId}
      component="form"
      spacing={2}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Controller
        name="title"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Role title"
            required
            error={!!errors.title}
            helperText={errors.title?.message}
          />
        )}
      />
      <Controller
        name="departmentId"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            select
            label="Department"
            required
            error={!!errors.departmentId}
            helperText={errors.departmentId?.message}
          >
            {departments.map((row) => (
              <MenuItem key={row.id} value={row.id}>
                {row.name}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
      <Controller
        name="designationId"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            select
            label="Designation"
            error={!!errors.designationId}
            helperText={errors.designationId?.message || 'Optional. Leave blank for a new role.'}
          >
            <MenuItem value="">None</MenuItem>
            {designations.map((row) => (
              <MenuItem key={row.id} value={row.id}>
                {row.name}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
      <Controller
        name="headcount"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            type="number"
            label="People needed"
            required
            inputProps={{ min: 1, max: 50 }}
            error={!!errors.headcount}
            helperText={errors.headcount?.message}
          />
        )}
      />
      <Controller
        name="experienceLevel"
        control={control}
        render={({ field }) => (
          <TextField {...field} select label="Experience" required>
            <MenuItem value="FRESHER">Fresher</MenuItem>
            <MenuItem value="EXPERIENCED">Experienced</MenuItem>
          </TextField>
        )}
      />
      <Controller
        name="minYears"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            type="number"
            label="Minimum years"
            required
            inputProps={{ min: 0, max: 40 }}
            error={!!errors.minYears}
            helperText={errors.minYears?.message || 'Fresher openings are saved with 0 years.'}
          />
        )}
      />
      <Controller
        name="responsibilities"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Responsibilities"
            required
            multiline
            minRows={4}
            error={!!errors.responsibilities}
            helperText={errors.responsibilities?.message}
          />
        )}
      />
      <Controller
        name="skillsText"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Skills and qualifications"
            required
            multiline
            minRows={3}
            error={!!errors.skillsText}
            helperText={errors.skillsText?.message}
          />
        )}
      />
    </Stack>
  );
}
