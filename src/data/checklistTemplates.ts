import { DestinationCategory, ExpenseCategory } from '@/types';

export interface ExpenseCategoryMeta {
  id: ExpenseCategory;
  label: string;
  icon: string;
}

export const EXPENSE_CATEGORIES: ExpenseCategoryMeta[] = [
  { id: 'hospedagem', label: 'Hospedagem', icon: 'home' },
  { id: 'transporte', label: 'Transporte', icon: 'navigation' },
  { id: 'alimentacao', label: 'Alimentação', icon: 'coffee' },
  { id: 'passeios', label: 'Passeios', icon: 'compass' },
  { id: 'compras', label: 'Compras', icon: 'shopping-bag' },
  { id: 'outros', label: 'Outros', icon: 'tag' },
];

export function getExpenseCategoryMeta(category: ExpenseCategory): ExpenseCategoryMeta {
  return (
    EXPENSE_CATEGORIES.find((item) => item.id === category) ??
    EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1]
  );
}

const UNIVERSAL_CHECKLIST_ITEMS: string[] = [
  'Documento de identidade / CNH',
  'Cartões e dinheiro em espécie',
  'Carregador de celular e power bank',
  'Itens de higiene pessoal',
  'Medicamentos de uso contínuo',
  'Fones de ouvido',
];

const CATEGORY_CHECKLIST_ITEMS: Record<DestinationCategory, string[]> = {
  praia: [
    'Protetor solar FPS 50+',
    'Óculos de sol',
    'Roupas de banho',
    'Chinelo e sandália',
    'Chapéu ou boné',
    'Máscara de snorkel',
    'Capa impermeável para celular',
  ],
  montanha: [
    'Casaco térmico ou corta-vento',
    'Segunda pele / blusa de lã',
    'Calçado fechado confortável',
    'Cachecol e luvas',
    'Hidratante labial',
    'Guarda-chuva compacto',
  ],
  cidade: [
    'Tênis confortável para caminhadas',
    'Mochila pequena para o dia',
    'Roupas casuais e para jantar',
    'Garrafa de água reutilizável',
    'Óculos de sol',
  ],
  cultura: [
    'Roupas leves e respiráveis',
    'Tênis confortável para centros históricos',
    'Chapéu e protetor solar',
    'Mochila antifurto',
    'Câmera ou espaço livre no celular',
  ],
  internacional: [
    'Passaporte válido',
    'Seguro viagem impresso/digital',
    'Adaptador universal de tomada',
    'Cartão internacional / moeda local',
    'Comprovantes de hospedagem e voos',
    'Chip internacional ou eSIM',
  ],
};

export function getSuggestedChecklistForCategory(
  category?: DestinationCategory,
): string[] {
  const specific = category ? CATEGORY_CHECKLIST_ITEMS[category] : [];
  return [...UNIVERSAL_CHECKLIST_ITEMS, ...specific];
}
