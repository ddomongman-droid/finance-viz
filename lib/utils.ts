import type { FinancialItem } from './types';

export function parseAmount(value: string | undefined): number {
  if (!value || value === '-') return 0;
  return parseFloat(value.replace(/,/g, '')) || 0;
}

export function toTrillions(value: number): number {
  return Math.round((value / 1_000_000_000_000) * 10) / 10;
}

export function formatKRW(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000_000) {
    return `${(value / 1_000_000_000_000).toFixed(1)}조`;
  }
  if (abs >= 100_000_000) {
    return `${(value / 100_000_000).toFixed(0)}억`;
  }
  return value.toLocaleString('ko-KR');
}

export function getBalanceSheetData(items: FinancialItem[]) {
  const get = (name: string) => items.find((i) => i.account_nm === name);

  const accounts = ['자산총계', '부채총계', '자본총계'];
  return accounts
    .map((name) => {
      const item = get(name);
      if (!item) return null;
      return {
        name,
        당기: toTrillions(parseAmount(item.thstrm_amount)),
        전기: toTrillions(parseAmount(item.frmtrm_amount)),
        전전기: item.bfefrmtrm_amount ? toTrillions(parseAmount(item.bfefrmtrm_amount)) : undefined,
        당기명: item.thstrm_nm,
        전기명: item.frmtrm_nm,
        전전기명: item.bfefrmtrm_nm,
      };
    })
    .filter(Boolean);
}

export function getIncomeStatementData(items: FinancialItem[]) {
  const get = (name: string) => items.find((i) => i.sj_div === 'IS' && i.account_nm === name);

  const accounts = ['매출액', '영업이익', '당기순이익(손실)'];
  return accounts
    .map((name) => {
      const item = get(name);
      if (!item) return null;
      return {
        name: name === '당기순이익(손실)' ? '당기순이익' : name,
        당기: toTrillions(parseAmount(item.thstrm_amount)),
        전기: toTrillions(parseAmount(item.frmtrm_amount)),
        전전기: item.bfefrmtrm_amount ? toTrillions(parseAmount(item.bfefrmtrm_amount)) : undefined,
        당기명: item.thstrm_nm,
        전기명: item.frmtrm_nm,
        전전기명: item.bfefrmtrm_nm,
      };
    })
    .filter(Boolean);
}

export function getKeyMetrics(items: FinancialItem[]) {
  const get = (sj: 'BS' | 'IS', name: string) =>
    items.find((i) => i.sj_div === sj && i.account_nm === name);

  const revenue = get('IS', '매출액');
  const opProfit = get('IS', '영업이익');
  const netProfit = items.find((i) => i.sj_div === 'IS' && i.account_nm.includes('당기순이익'));
  const totalAssets = get('BS', '자산총계');
  const totalDebt = get('BS', '부채총계');
  const totalEquity = get('BS', '자본총계');

  const revenueAmt = parseAmount(revenue?.thstrm_amount);
  const opProfitAmt = parseAmount(opProfit?.thstrm_amount);
  const netProfitAmt = parseAmount(netProfit?.thstrm_amount);
  const totalAssetsAmt = parseAmount(totalAssets?.thstrm_amount);
  const totalDebtAmt = parseAmount(totalDebt?.thstrm_amount);
  const totalEquityAmt = parseAmount(totalEquity?.thstrm_amount);

  return {
    revenue: revenueAmt,
    opProfit: opProfitAmt,
    netProfit: netProfitAmt,
    totalAssets: totalAssetsAmt,
    totalDebt: totalDebtAmt,
    totalEquity: totalEquityAmt,
    opMargin: revenueAmt > 0 ? (opProfitAmt / revenueAmt) * 100 : null,
    netMargin: revenueAmt > 0 ? (netProfitAmt / revenueAmt) * 100 : null,
    debtRatio: totalEquityAmt > 0 ? (totalDebtAmt / totalEquityAmt) * 100 : null,
    thstrm_nm: revenue?.thstrm_nm ?? '',
  };
}
