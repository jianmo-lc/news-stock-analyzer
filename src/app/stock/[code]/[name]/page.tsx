'use client';

import { use } from 'react';
import StockKLine from '@/components/StockKLine';

export default function StockPage({
  params,
}: {
  params: Promise<{ code: string; name: string }>;
}) {
  const resolvedParams = use(params);
  const code = resolvedParams.code;

  let stockCode: string;
  const codeLower = code.toLowerCase();

  if (codeLower.endsWith('-sh') || codeLower.endsWith('-sz')) {
    const parts = code.split('-');
    stockCode = `${parts[0].toUpperCase()}.${parts[1].toUpperCase()}`;
  } else if (codeLower.endsWith('sh') || codeLower.endsWith('sz')) {
    const market = codeLower.slice(-2);
    const number = code.slice(0, -2);
    stockCode = `${number.toUpperCase()}.${market.toUpperCase()}`;
  } else {
    stockCode = code.toUpperCase() + '.SH';
  }

  const stockName = decodeURIComponent(resolvedParams.name);

  return <StockKLine stockCode={stockCode} stockName={stockName} />;
}
