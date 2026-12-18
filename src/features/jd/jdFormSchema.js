import { z } from 'zod';

export const jdRequestSchema = z
  .object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
    departmentId: z.string().uuid('Choose a department'),
    designationId: z.string(),
    headcount: z.coerce.number().int().min(1, 'At least 1').max(50, 'At most 50'),
    experienceLevel: z.enum(['FRESHER', 'EXPERIENCED']),
    minYears: z.coerce.number().int().min(0).max(40),
    responsibilities: z
      .string()
      .trim()
      .min(10, 'Describe the responsibilities')
      .max(8000),
    skillsText: z.string().trim().min(2, 'Add the skills you need').max(4000),
  })
  .superRefine((value, ctx) => {
    if (value.experienceLevel !== 'FRESHER' && value.minYears < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['minYears'],
        message: 'Minimum years cannot be negative',
      });
    }
    if (value.designationId && !z.string().uuid().safeParse(value.designationId).success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['designationId'],
        message: 'Choose a valid designation',
      });
    }
  });

export function toJdPayload(values) {
  return {
    title: values.title.trim(),
    departmentId: values.departmentId,
    designationId: values.designationId || undefined,
    headcount: Number(values.headcount),
    experienceLevel: values.experienceLevel,
    minYears: values.experienceLevel === 'FRESHER' ? 0 : Number(values.minYears),
    responsibilities: values.responsibilities.trim(),
    skillsText: values.skillsText.trim(),
  };
}
