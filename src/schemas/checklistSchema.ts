import { z } from 'zod';

export const checklistItemSchema = z.object({
  label: z
    .string()
    .trim()
    .min(1, 'Informe o item da bagagem.')
    .min(2, 'Use pelo menos 2 caracteres.')
    .max(80, 'Use no máximo 80 caracteres.'),
});

export type ChecklistItemFormValues = z.infer<typeof checklistItemSchema>;
