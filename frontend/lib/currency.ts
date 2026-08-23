const inrFormatter = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function formatINR(value: number): string {
  const amount = Number.isFinite(value) ? value : 0;
  return `Rs ${inrFormatter.format(amount)}`;
}
