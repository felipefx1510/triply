import { z } from 'zod';

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const activitySchema = z.object({
  time: z
    .string()
    .trim()
    .min(1, 'Selecione o horário.')
    .regex(TIME_REGEX, 'Informe um horário válido (HH:mm).'),
  title: z
    .string()
    .trim()
    .min(1, 'Informe o nome da atividade.')
    .min(2, 'Use pelo menos 2 caracteres.')
    .max(80, 'Use no máximo 80 caracteres.'),
  location: z
    .string()
    .trim()
    .min(1, 'Informe a localização.')
    .min(2, 'Use pelo menos 2 caracteres.')
    .max(80, 'Use no máximo 80 caracteres.'),
  description: z
    .string()
    .max(200, 'A descrição pode ter no máximo 200 caracteres.')
    .optional(),
});

export type ActivityFormValues = z.infer<typeof activitySchema>;
