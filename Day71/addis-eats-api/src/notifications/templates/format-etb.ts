export function formatEtb(priceSantim: number): string {
  const amount = priceSantim / 100;

  return `${new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)} ETB`;
}
