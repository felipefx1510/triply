import { z } from 'zod';

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Informe seu nome.')
    .min(3, 'O nome deve ter pelo menos 3 caracteres.')
    .max(60, 'Use no máximo 60 caracteres.'),
  email: z
    .string()
    .trim()
    .min(1, 'Informe seu e-mail.')
    .email('Digite um e-mail válido.'),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
