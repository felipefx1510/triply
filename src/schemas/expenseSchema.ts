import { z } from 'zod';

import { parseCurrencyInput } from '@/utils';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const expenseSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, 'Informe a descrição do gasto.')
    .min(2, 'Use pelo menos 2 caracteres.')
    .max(80, 'Use no máximo 80 caracteres.'),
  amount: z
    .string()
    .trim()
    .min(1, 'Informe o valor.')
    .refine((value) => {
      const cleaned = value.replace(/[^\d.,-]/g, '');
      if (!cleaned || cleaned === '-') {
        return false;
      }
      const parsed = parseCurrencyInput(value);
      return Number.isFinite(parsed) && parsed > 0;
    }, 'Informe um valor maior que zero.'),
  category: z.enum([
    'hospedagem',
    'transporte',
    'alimentacao',
    'passeios',
    'compras',
    'outros',
  ]),
  date: z
    .string()
    .min(1, 'Selecione a data.')
    .regex(ISO_DATE_REGEX, 'Data inválida.'),
});

export type ExpenseFormValues = z.infer<typeof expenseSchema>;
