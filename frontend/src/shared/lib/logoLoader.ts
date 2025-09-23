const logos = import.meta.glob(`/src/assets/companyLogos/*.png`, {
  eager: true,
});

export function getLogo(stockCode: string) {
  const key = `/src/assets/companyLogos/${stockCode}.png`;
  return (logos[key] as { default: string })?.default ?? '';
}
