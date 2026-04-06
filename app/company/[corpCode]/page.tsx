import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getCorpsFromFile } from '@/lib/getCorps';
import FinancialDashboard from '@/components/FinancialDashboard';

interface PageProps {
  params: Promise<{ corpCode: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { corpCode } = await params;
  const corps = getCorpsFromFile();
  const corp = corps.find((c) => c.corp_code === corpCode);
  if (!corp) return { title: '기업 정보 없음' };
  return {
    title: `${corp.corp_name} 재무 분석 | 재무 데이터 분석`,
    description: `${corp.corp_name}의 재무상태표, 손익계산서 차트와 AI 분석`,
  };
}

export default async function CompanyPage({ params }: PageProps) {
  const { corpCode } = await params;
  const corps = getCorpsFromFile();
  const corp = corps.find((c) => c.corp_code === corpCode);

  if (!corp) notFound();

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="border-b border-white/60 bg-white/70 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
          <a href="/" className="flex items-center gap-2 font-bold text-xl text-gray-900 shrink-0">
            <span className="text-2xl">📊</span>
            <span className="hidden sm:inline">재무 데이터 분석</span>
          </a>
          <div className="hidden sm:flex items-center text-gray-300">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
          <span className="text-gray-700 font-medium truncate">{corp.corp_name}</span>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Company Info */}
        <div className="mb-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-3 mb-1 flex-wrap">
                <h1 className="text-2xl font-bold text-gray-900">{corp.corp_name}</h1>
                {corp.stock_code && (
                  <span className="text-sm font-mono bg-blue-50 text-blue-600 px-2.5 py-1 rounded-lg">
                    {corp.stock_code}
                  </span>
                )}
              </div>
              {corp.corp_eng_name && (
                <p className="text-sm text-gray-400">{corp.corp_eng_name}</p>
              )}
            </div>
            <div className="flex flex-col gap-1 text-right">
              <div className="flex items-center gap-2 justify-end">
                <span className="text-xs text-gray-400">Corp Code</span>
                <code className="text-sm font-mono bg-gray-100 text-gray-700 px-2.5 py-1 rounded-lg select-all">
                  {corp.corp_code}
                </code>
              </div>
              {corp.stock_code && (
                <a
                  href={`https://finance.naver.com/item/main.nhn?code=${corp.stock_code}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-500 hover:text-blue-700 transition-colors text-right"
                >
                  네이버 금융에서 보기 →
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Dashboard */}
        <FinancialDashboard corp={corp} />
      </div>
    </main>
  );
}
