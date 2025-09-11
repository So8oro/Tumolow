const masterFile = [
  {
    stockCode: '100090',
    companyName: 'SK오션플랜트',
  },
];

const masterFileMap: Record<string, string> = masterFile.reduce(
  (acc, cur) => {
    acc[cur.stockCode] = cur.companyName;
    return acc;
  },
  {} as Record<string, string>,
);

export { masterFileMap };
