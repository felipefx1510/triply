export function formatCurrency(value: number): string {
  try {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    const fixed = value.toFixed(2).replace('.', ',');
    return `R$ ${fixed}`;
  }
}

export function formatCurrencyCompact(value: number): string {
  try {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `R$ ${Math.round(value)}`;
  }
}

export function parseCurrencyInput(raw: string): number {
  const cleaned = raw
    .replace(/[^\d.,-]/g, '')
    .replace(/\.(?=\d{3}(?:[.,]|$))/g, '')
    .replace(',', '.');
  const parsed = Number(cleaned);
  return Number.isNaN(parsed) ? 0 : parsed;
}
