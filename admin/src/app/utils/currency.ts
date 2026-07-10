export function formatUsd(price: number): string {
  return `$${price.toFixed(2)}`;
}

export function formatSdg(priceSdg: number): string {
  return `${priceSdg.toFixed(2)} ج.س.`;
}

export function formatDual(priceUsd: number, rate: number): { usd: string; sdg: string; sdgValue: number } {
  const sdgValue = priceUsd * rate;
  return {
    usd: formatUsd(priceUsd),
    sdg: formatSdg(sdgValue),
    sdgValue,
  };
}
