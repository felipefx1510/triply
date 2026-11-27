import { Trip, User } from '@/types';
import { addDays, startOfToday, toISODate } from '@/utils';

export const DEMO_USER: User = {
  id: 'user_demo_triply',
  name: 'Felipe Oliveira',
  email: 'demo@triply.com',
  password: '123456',
  createdAt: '2026-01-10T10:00:00.000Z',
};

export function createSeedTrips(userId: string): Trip[] {
  const today = startOfToday();

  const noronhaStart = addDays(today, 12);
  const noronhaEnd = addDays(today, 16);

  const gramadoStart = addDays(today, 45);
  const gramadoEnd = addDays(today, 48);

  const rioStart = addDays(today, -34);
  const rioEnd = addDays(today, -31);

  return [
    {
      id: 'trip_seed_noronha',
      userId,
      name: 'Férias em Noronha',
      destinationId: 'fernando-de-noronha',
      startDate: toISODate(noronhaStart),
      endDate: toISODate(noronhaEnd),
      travelers: 2,
      budget: 8500,
      description:
        'Viagem para relaxar, fazer mergulho livre na Baía do Sancho e curtir o pôr do sol no Boldró.',
      createdAt: new Date().toISOString(),
      itinerary: [
        {
          dayNumber: 1,
          date: toISODate(noronhaStart),
          title: 'Chegada e ambientação',
          activities: [
            {
              id: 'act_noronha_1',
              time: '09:00',
              title: 'Chegada ao aeroporto de Noronha',
              location: 'Aeroporto Governador Carlos Wilson',
              description: 'Desembarque e traslado até a pousada.',
            },
            {
              id: 'act_noronha_2',
              time: '11:00',
              title: 'Check-in na pousada',
              location: 'Vila dos Remédios',
              description: 'Acomodação e descanso rápido após o voo.',
            },
            {
              id: 'act_noronha_3',
              time: '14:30',
              title: 'Passeio na Praia do Cachorro',
              location: 'Praia do Cachorro',
              description: 'Primeiro mergulho e caminhada pela vila histórica.',
            },
            {
              id: 'act_noronha_4',
              time: '19:30',
              title: 'Jantar de boas-vindas',
              location: 'Restaurante Mergulhão',
              description: 'Frutos do mar frescos com vista para o Porto.',
            },
          ],
        },
        {
          dayNumber: 2,
          date: toISODate(addDays(noronhaStart, 1)),
          title: 'Praias do Mar de Dentro',
          activities: [
            {
              id: 'act_noronha_5',
              time: '08:30',
              title: 'Trilha e mergulho na Baía do Sancho',
              location: 'PARNAMAR — Baía do Sancho',
              description: 'Levar snorkel e protetor solar biodegradável.',
            },
            {
              id: 'act_noronha_6',
              time: '16:30',
              title: 'Pôr do sol no Mirante do Boldró',
              location: 'Forte de São Pedro do Boldró',
              description: 'Vista clássica para o Morro Dois Irmãos.',
            },
          ],
        },
        {
          dayNumber: 3,
          date: toISODate(addDays(noronhaStart, 2)),
          title: 'Passeio de barco e ilhatour',
          activities: [
            {
              id: 'act_noronha_7',
              time: '09:00',
              title: 'Passeio de barco com golfinhos',
              location: 'Porto de Santo Antônio',
              description: 'Parada para banho na Praia do Sancho.',
            },
          ],
        },
        {
          dayNumber: 4,
          date: toISODate(addDays(noronhaStart, 3)),
          title: 'Dia livre na Baía dos Porcos',
          activities: [],
        },
        {
          dayNumber: 5,
          date: toISODate(noronhaEnd),
          title: 'Últimos passeios e retorno',
          activities: [
            {
              id: 'act_noronha_8',
              time: '10:00',
              title: 'Café e compras de lembranças',
              location: 'Vila dos Remédios',
            },
            {
              id: 'act_noronha_9',
              time: '14:00',
              title: 'Embarque de retorno',
              location: 'Aeroporto de Fernando de Noronha',
            },
          ],
        },
      ],
      expenses: [
        {
          id: 'exp_noronha_1',
          description: 'Passagens aéreas (ida e volta)',
          amount: 2450,
          category: 'transporte',
          date: toISODate(noronhaStart),
        },
        {
          id: 'exp_noronha_2',
          description: 'Pousada Vila dos Remédios (4 diárias)',
          amount: 3200,
          category: 'hospedagem',
          date: toISODate(noronhaStart),
        },
        {
          id: 'exp_noronha_3',
          description: 'Taxa de Preservação Ambiental + PARNAMAR',
          amount: 920,
          category: 'passeios',
          date: toISODate(noronhaStart),
        },
        {
          id: 'exp_noronha_4',
          description: 'Reserva passeio de barco',
          amount: 580,
          category: 'passeios',
          date: toISODate(addDays(noronhaStart, 2)),
        },
      ],
      checklist: [
        { id: 'chk_noronha_1', label: 'Documento de identidade / CNH', checked: true },
        { id: 'chk_noronha_2', label: 'Comprovante da Taxa de Preservação', checked: true },
        { id: 'chk_noronha_3', label: 'Protetor solar biodegradável FPS 50+', checked: true },
        { id: 'chk_noronha_4', label: 'Máscara de snorkel e nadadeira', checked: false },
        { id: 'chk_noronha_5', label: 'Roupas de banho e chinelo', checked: false },
        { id: 'chk_noronha_6', label: 'Capa impermeável para celular', checked: false },
      ],
      photos: [],
    },
    {
      id: 'trip_seed_gramado',
      userId,
      name: 'Escapada na Serra Gaúcha',
      destinationId: 'gramado',
      startDate: toISODate(gramadoStart),
      endDate: toISODate(gramadoEnd),
      travelers: 2,
      budget: 4200,
      description:
        'Roteiro gastronômico com fondue, passeio no Lago Negro e cafés coloniais.',
      createdAt: new Date().toISOString(),
      itinerary: [
        {
          dayNumber: 1,
          date: toISODate(gramadoStart),
          title: 'Chegada e centro de Gramado',
          activities: [
            {
              id: 'act_gramado_1',
              time: '13:00',
              title: 'Check-in no hotel',
              location: 'Centro de Gramado',
            },
            {
              id: 'act_gramado_2',
              time: '16:00',
              title: 'Caminhada pela Rua Coberta',
              location: 'Av. Borges de Medeiros',
              description: 'Chocolate quente e lojas artesanais.',
            },
            {
              id: 'act_gramado_3',
              time: '20:00',
              title: 'Sequência de fondue',
              location: 'Château de La Fondue',
            },
          ],
        },
        {
          dayNumber: 2,
          date: toISODate(addDays(gramadoStart, 1)),
          title: 'Parques e natureza',
          activities: [
            {
              id: 'act_gramado_4',
              time: '09:30',
              title: 'Passeio de pedalinho no Lago Negro',
              location: 'Lago Negro',
            },
          ],
        },
        {
          dayNumber: 3,
          date: toISODate(addDays(gramadoStart, 2)),
          title: 'Exploração — Dia 3',
          activities: [],
        },
        {
          dayNumber: 4,
          date: toISODate(gramadoEnd),
          title: 'Últimos passeios e retorno',
          activities: [],
        },
      ],
      expenses: [
        {
          id: 'exp_gramado_1',
          description: 'Hotel Centro de Gramado (3 diárias)',
          amount: 1850,
          category: 'hospedagem',
          date: toISODate(gramadoStart),
        },
        {
          id: 'exp_gramado_2',
          description: 'Transfer Porto Alegre — Gramado',
          amount: 340,
          category: 'transporte',
          date: toISODate(gramadoStart),
        },
      ],
      checklist: [
        { id: 'chk_gramado_1', label: 'Casaco térmico ou corta-vento', checked: true },
        { id: 'chk_gramado_2', label: 'Calçado fechado confortável', checked: false },
        { id: 'chk_gramado_3', label: 'Cachecol e luvas', checked: false },
        { id: 'chk_gramado_4', label: 'Carregador e power bank', checked: false },
      ],
      photos: [],
    },
    {
      id: 'trip_seed_rio',
      userId,
      name: 'Fim de semana no Rio',
      destinationId: 'rio-de-janeiro',
      startDate: toISODate(rioStart),
      endDate: toISODate(rioEnd),
      travelers: 3,
      budget: 3600,
      description:
        'Viagem rápida com amigos para conhecer os principais cartões-postais.',
      createdAt: new Date(Date.now() - 40 * 86400000).toISOString(),
      itinerary: [
        {
          dayNumber: 1,
          date: toISODate(rioStart),
          title: 'Chegada e Zona Sul',
          activities: [
            {
              id: 'act_rio_1',
              time: '10:30',
              title: 'Visita ao Cristo Redentor',
              location: 'Corcovado',
            },
            {
              id: 'act_rio_2',
              time: '16:30',
              title: 'Pôr do sol no Arpoador',
              location: 'Praia do Arpoador',
            },
          ],
        },
        {
          dayNumber: 2,
          date: toISODate(addDays(rioStart, 1)),
          title: 'Pão de Açúcar e Urca',
          activities: [],
        },
        {
          dayNumber: 3,
          date: toISODate(addDays(rioStart, 2)),
          title: 'Exploração — Dia 3',
          activities: [],
        },
        {
          dayNumber: 4,
          date: toISODate(rioEnd),
          title: 'Últimos passeios e retorno',
          activities: [],
        },
      ],
      expenses: [
        {
          id: 'exp_rio_1',
          description: 'Apartamento em Ipanema',
          amount: 1650,
          category: 'hospedagem',
          date: toISODate(rioStart),
        },
        {
          id: 'exp_rio_2',
          description: 'Ingressos Cristo Redentor e Bondinho',
          amount: 720,
          category: 'passeios',
          date: toISODate(rioStart),
        },
        {
          id: 'exp_rio_3',
          description: 'Restaurantes e quiosques',
          amount: 890,
          category: 'alimentacao',
          date: toISODate(addDays(rioStart, 1)),
        },
      ],
      checklist: [
        { id: 'chk_rio_1', label: 'Documento de identidade', checked: true },
        { id: 'chk_rio_2', label: 'Óculos de sol e protetor', checked: true },
        { id: 'chk_rio_3', label: 'Tênis para caminhada', checked: true },
      ],
      photos: [],
    },
  ];
}
