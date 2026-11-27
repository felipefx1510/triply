import { ImageSourcePropType } from 'react-native';

import { Destination } from '@/types';

export const LOGIN_HERO_IMAGE: ImageSourcePropType = require('../../assets/images/login-hero.jpg');

export const DESTINATIONS: Destination[] = [
  {
    id: 'fernando-de-noronha',
    name: 'Fernando de Noronha',
    location: 'Pernambuco, Brasil',
    country: 'Brasil',
    category: 'praia',
    image: require('../../assets/images/destinations/fernando-de-noronha.jpg'),
    rating: 4.9,
    description:
      'Arquipélago paradisíaco com águas cristalinas, vida marinha preservada e algumas das praias mais premiadas do mundo.',
    bestSeason: 'Ago — Nov',
    averageDailyCost: 950,
    highlights: ['Baía do Sancho', 'Mirante Dois Irmãos', 'Mergulho livre'],
    featured: true,
  },
  {
    id: 'rio-de-janeiro',
    name: 'Rio de Janeiro',
    location: 'Rio de Janeiro, Brasil',
    country: 'Brasil',
    category: 'cidade',
    image: require('../../assets/images/destinations/rio-de-janeiro.jpg'),
    rating: 4.8,
    description:
      'Combinação única de montanhas, praias icônicas, música e gastronomia vibrante com vistas panorâmicas inesquecíveis.',
    bestSeason: 'Abr — Out',
    averageDailyCost: 520,
    highlights: ['Pão de Açúcar', 'Cristo Redentor', 'Praia de Ipanema'],
    featured: true,
  },
  {
    id: 'gramado',
    name: 'Gramado',
    location: 'Rio Grande do Sul, Brasil',
    country: 'Brasil',
    category: 'montanha',
    image: require('../../assets/images/destinations/gramado.jpg'),
    rating: 4.8,
    description:
      'Charme europeu na Serra Gaúcha, com clima ameno, ruas arborizadas por hortênsias, gastronomia acolhedora e vinícolas próximas.',
    bestSeason: 'Mai — Ago',
    averageDailyCost: 580,
    highlights: ['Lago Negro', 'Rua Coberta', 'Rota da Serra'],
    featured: true,
  },
  {
    id: 'salvador',
    name: 'Salvador',
    location: 'Bahia, Brasil',
    country: 'Brasil',
    category: 'cultura',
    image: require('../../assets/images/destinations/salvador.jpg'),
    rating: 4.7,
    description:
      'Centro histórico colorido, herança afro-brasileira marcante, culinária baiana autêntica e pôr do sol na Baía de Todos-os-Santos.',
    bestSeason: 'Set — Mar',
    averageDailyCost: 430,
    highlights: ['Pelourinho', 'Elevador Lacerda', 'Farol da Barra'],
  },
  {
    id: 'paris',
    name: 'Paris',
    location: 'Île-de-France, França',
    country: 'França',
    category: 'internacional',
    image: require('../../assets/images/destinations/paris.jpg'),
    rating: 4.9,
    description:
      'A Cidade Luz encanta com museus lendários, arquitetura clássica, cafés históricos e passeios ao entardecer às margens do Sena.',
    bestSeason: 'Abr — Jun',
    averageDailyCost: 1150,
    highlights: ['Torre Eiffel', 'Museu do Louvre', 'Montmartre'],
    featured: true,
  },
  {
    id: 'roma',
    name: 'Roma',
    location: 'Lácio, Itália',
    country: 'Itália',
    category: 'internacional',
    image: require('../../assets/images/destinations/roma.jpg'),
    rating: 4.8,
    description:
      'Um museu a céu aberto que reúne ruínas milenares, praças encantadoras, arte renascentista e a autêntica culinária italiana.',
    bestSeason: 'Abr — Out',
    averageDailyCost: 980,
    highlights: ['Coliseu', 'Fontana di Trevi', 'Trastevere'],
  },
  {
    id: 'toquio',
    name: 'Tóquio',
    location: 'Kanto, Japão',
    country: 'Japão',
    category: 'internacional',
    image: require('../../assets/images/destinations/toquio.jpg'),
    rating: 4.9,
    description:
      'Contraste fascinante entre templos centenários, bairros futuristas, gastronomia premiada e jardins serenos.',
    bestSeason: 'Mar — Mai',
    averageDailyCost: 1080,
    highlights: ['Senso-ji', 'Shibuya', 'Jardins de Shinjuku'],
    featured: true,
  },
];

export function getDestinationById(id: string): Destination | undefined {
  return DESTINATIONS.find((destination) => destination.id === id);
}
