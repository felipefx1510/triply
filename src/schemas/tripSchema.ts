import { z } from 'zod';

import {
  getTripDurationDays,
  parseCurrencyInput,
  parseISODate,
  startOfToday,
} from '@/utils';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const tripSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Informe o nome da viagem.')
      .min(3, 'O nome deve ter pelo menos 3 caracteres.')
      .max(60, 'Use no máximo 60 caracteres.'),
    destinationId: z.string().min(1, 'Selecione um destino.'),
    startDate: z
      .string()
      .min(1, 'Selecione a data de partida.')
      .regex(ISO_DATE_REGEX, 'Data de partida inválida.')
      .refine(
        (value) => parseISODate(value).getTime() >= startOfToday().getTime(),
        'A data de partida não pode estar no passado.',
      ),
    endDate: z
      .string()
      .min(1, 'Selecione a data de retorno.')
      .regex(ISO_DATE_REGEX, 'Data de retorno inválida.'),
    travelers: z
      .number()
      .int('Informe um número inteiro.')
      .min(1, 'Informe pelo menos 1 viajante.')
      .max(20, 'Máximo de 20 viajantes.'),
    budget: z
      .string()
      .trim()
      .min(1, 'Informe o orçamento estimado.')
      .refine((value) => {
        const cleaned = value.replace(/[^\d.,-]/g, '');
        if (!cleaned || cleaned === '-') {
          return false;
        }
        const parsed = parseCurrencyInput(value);
        return Number.isFinite(parsed) && parsed >= 0;
      }, 'Informe um orçamento válido e não negativo.'),
    description: z
      .string()
      .max(300, 'A descrição pode ter no máximo 300 caracteres.')
      .optional(),
  })
  .refine(
    (data) => {
      if (!ISO_DATE_REGEX.test(data.startDate) || !ISO_DATE_REGEX.test(data.endDate)) {
        return true;
      }
      return parseISODate(data.endDate).getTime() > parseISODate(data.startDate).getTime();
    },
    {
      message: 'A data de retorno deve ser posterior à partida.',
      path: ['endDate'],
    },
  )
  .refine(
    (data) => {
      if (!ISO_DATE_REGEX.test(data.startDate) || !ISO_DATE_REGEX.test(data.endDate)) {
        return true;
      }
      return getTripDurationDays(data.startDate, data.endDate) <= 60;
    },
    {
      message: 'A duração máxima permitida é de 60 dias.',
      path: ['endDate'],
    },
  );

export type TripFormValues = z.infer<typeof tripSchema>;
