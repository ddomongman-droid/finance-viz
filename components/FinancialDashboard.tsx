'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import type { Corp, FinancialItem, FinancialResponse, FsDiv, ReportCode } from '@/lib/types';
import { formatKRW, getKeyMetrics } from '@/lib/utils';
import AiAnalysisCard from './AiAnalysisCard';

const BalanceSheetChart = dynamic(() => import('./BalanceSheetChart'), { ssr: false });
const IncomeStatementChart = dynamic(() => import('./IncomeStatementChart'), { ssr: false });

interface Props {
  corp: Corp;
}

const REPORT_OPTIONS: { label: string; value: ReportCode }[] = [
  { label: '사업보고서', value: '11011' },
  { label: '반기보고서', value: '11012' },
  { label: '3분기보고서', value: '11014' },
  { label: '1분기보고서', value: '11013' },
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 10 }, (_, i) => String(currentYear - 1 - i));

export default function FinancialDashboard({ corp }: Props) {
  const [bsns_year, setBsnsYear] = useState(String(currentYear - 1));
  const [reprt_code, setReprtCode] = useState<ReportCode>('11011');
  const [fsDiv, setFsDiv] = useState<FsDiv>('CFS');
  const [items, setItems] = useState<FinancialItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasFetched, setHasFetched] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    setHasFetched(true);
    try {
      const params = new URLSearchParams({
        corp_code: corp.corp_code,
        bsns_year,
        reprt_code,
      });
      const res = await fetch(`/api/financial?${params}`);
      const data: FinancialResponse = await res.json();

      if (data.status !== '000') {
        const errorMessages: Record<string, string> = {
          '013': '해당 기간에 공시된 데이터가 없습니다.',
          '010': 'API 인증키가 유효하지 않습니다.',
          '020': 'API 요청 한도를 초과했습니다.',
        };
        setError(errorMessages[data.status] ?? `오류: ${data.message} (코드: ${data.status})`);
        setItems([]);
      } else {
        setItems(data.list ?? []);
      }
    } catch {
      setError('데이터를 가져오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  }, [corp.corp_code, bsns_year, reprt_code]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = items.filter((i) => i.fs_div === fsDiv);
  const hasCFS = items.some((i) => i.fs_div === 'CFS');
  const hasOFS = items.some((i) => i.fs_div === 'OFS');
  const metrics = filtered.length > 0 ? getKeyMetrics(filtered) : null;
  const reportLabel = REPORT_OPTIONS.find((r) => r.value === reprt_code)?.label ?? '';

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">사업연도</label>
            <select
              value={bsns_year}
              onChange={(e) => setBsnsYear(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>{y}년</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">보고서 종류</label>
            <select
              value={reprt_code}
              onChange={(e) => setReprtCode(e.target.value as ReportCode)}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
            >
              {REPORT_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          {(hasCFS || hasOFS) && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">재무제표</label>
              <div className="flex rounded-lg border border-gray-200 overflow-hidden">
                {hasCFS && (
                  <button
                    onClick={() => setFsDiv('CFS')}
                    className={`px-3 py-2 text-sm font-medium transition-colors ${
                      fsDiv === 'CFS'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    연결
                  </button>
                )}
                {hasOFS && (
                  <button
                    onClick={() => setFsDiv('OFS')}
                    className={`px-3 py-2 text-sm font-medium transition-colors ${
                      fsDiv === 'OFS'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    개별
                  </button>
                )}
              </div>
            </div>
          )}

          <button
            onClick={fetchData}
            disabled={loading}
            className="px-5 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg
              hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? '조회 중...' : '조회'}
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="text-4xl mb-3 animate-spin inline-block">⚙️</div>
          <p className="text-gray-500 text-sm">DART에서 재무 데이터를 가져오고 있어요...</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
          <div className="text-3xl mb-2">😕</div>
          <p className="text-red-700 font-medium">{error}</p>
          <button
            onClick={fetchData}
            className="mt-4 px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
          >
            다시 시도
          </button>
        </div>
      )}

      {/* Key Metrics */}
      {!loading && !error && metrics && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              {
                label: '매출액',
                value: formatKRW(metrics.revenue),
                suffix: '원',
                color: 'blue',
                icon: '💰',
              },
              {
                label: '영업이익',
                value: formatKRW(metrics.opProfit),
                suffix: '원',
                color: 'green',
                icon: '📈',
                sub: metrics.opMargin !== null
                  ? `영업이익률 ${metrics.opMargin.toFixed(1)}%`
                  : undefined,
              },
              {
                label: '당기순이익',
                value: formatKRW(metrics.netProfit),
                suffix: '원',
                color: 'emerald',
                icon: '✅',
                sub: metrics.netMargin !== null
                  ? `순이익률 ${metrics.netMargin.toFixed(1)}%`
                  : undefined,
              },
              {
                label: '자산총계',
                value: formatKRW(metrics.totalAssets),
                suffix: '원',
                color: 'indigo',
                icon: '🏦',
                sub: metrics.debtRatio !== null
                  ? `부채비율 ${metrics.debtRatio.toFixed(0)}%`
                  : undefined,
              },
            ].map((m) => (
              <div key={m.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">{m.icon}</span>
                  <span className="text-xs font-semibold text-gray-500">{m.label}</span>
                </div>
                <p className="text-xl font-bold text-gray-900">{m.value}</p>
                {m.suffix && <span className="text-xs text-gray-400">{m.suffix}</span>}
                {m.sub && <p className="text-xs text-gray-500 mt-1">{m.sub}</p>}
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="font-bold text-gray-800 mb-1">재무상태표</h3>
              <p className="text-xs text-gray-400 mb-4">자산 · 부채 · 자본 (조 원)</p>
              <BalanceSheetChart items={filtered} />
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="font-bold text-gray-800 mb-1">손익계산서</h3>
              <p className="text-xs text-gray-400 mb-4">매출 · 영업이익 · 순이익 (조 원)</p>
              <IncomeStatementChart items={filtered} />
            </div>
          </div>

          {/* Detail Table */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-50">
              <h3 className="font-bold text-gray-800">
                상세 계정 내역
                <span className="ml-2 text-sm font-normal text-gray-400">
                  {bsns_year}년 {reportLabel} · {fsDiv === 'CFS' ? '연결재무제표' : '개별재무제표'}
                </span>
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">재무제표</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">계정명</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">당기</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">전기</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">전전기</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered
                    .sort((a, b) => parseInt(a.ord) - parseInt(b.ord))
                    .filter((item, index, arr) =>
                      arr.findIndex((i) => i.account_nm === item.account_nm && i.sj_div === item.sj_div) === index
                    )
                    .map((item, i) => (
                      <tr key={`${item.sj_div}-${item.account_nm}-${i}`} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${
                            item.sj_div === 'BS'
                              ? 'bg-blue-50 text-blue-600'
                              : 'bg-green-50 text-green-600'
                          }`}>
                            {item.sj_nm}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-gray-900">{item.account_nm}</td>
                        <td className="px-4 py-3 text-right text-gray-700 font-mono text-xs">{item.thstrm_amount || '-'}</td>
                        <td className="px-4 py-3 text-right text-gray-500 font-mono text-xs">{item.frmtrm_amount || '-'}</td>
                        <td className="px-4 py-3 text-right text-gray-400 font-mono text-xs">{item.bfefrmtrm_amount || '-'}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Analysis */}
          <AiAnalysisCard
            request={{
              companyName: corp.corp_name,
              bsns_year,
              reprt_code,
              fsDiv,
              items: filtered,
            }}
          />
        </>
      )}

      {/* Empty state */}
      {!loading && !error && hasFetched && filtered.length === 0 && items.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-100 rounded-2xl p-6 text-center text-sm text-yellow-700">
          선택한 재무제표 유형({fsDiv})의 데이터가 없습니다. 다른 유형을 선택해 보세요.
        </div>
      )}
    </div>
  );
}
