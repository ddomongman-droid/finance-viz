'use client';

import { useState, useEffect, useRef } from 'react';
import type { AnalyzeRequest } from '@/lib/types';

interface Props {
  request: Omit<AnalyzeRequest, 'items'> & { items: AnalyzeRequest['items'] };
}

export default function AiAnalysisCard({ request }: Props) {
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCountdown = (seconds: number) => {
    setCountdown(seconds);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const fetchAnalysis = async () => {
    setLoading(true);
    setError('');
    setAnalysis('');
    setDone(false);
    setCountdown(0);
    if (timerRef.current) clearInterval(timerRef.current);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      const data = await res.json();

      if (res.status === 429) {
        const secs = data.retryAfter ?? 60;
        setError(data.error ?? 'API 한도 초과');
        startCountdown(secs);
      } else if (!res.ok || data.error) {
        setError(data.error ?? '분석 중 오류가 발생했습니다.');
      } else {
        setAnalysis(data.analysis ?? '');
        setDone(true);
      }
    } catch {
      setError('네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setLoading(false);
    }
  };

  const renderMarkdown = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('## ')) {
        return <h2 key={i} className="text-lg font-bold text-gray-800 mt-5 mb-2">{line.slice(3)}</h2>;
      }
      if (line.startsWith('### ')) {
        return <h3 key={i} className="text-base font-semibold text-gray-700 mt-4 mb-1">{line.slice(4)}</h3>;
      }
      if (/^\*\*(.+?)\*\*/.test(line)) {
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={i} className="text-gray-700 leading-relaxed mt-1">
            {parts.map((part, j) =>
              part.startsWith('**') && part.endsWith('**')
                ? <strong key={j} className="font-semibold text-gray-900">{part.slice(2, -2)}</strong>
                : part
            )}
          </p>
        );
      }
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return (
          <li key={i} className="text-gray-700 leading-relaxed ml-4 list-disc mt-0.5">
            {line.slice(2)}
          </li>
        );
      }
      if (line.trim() === '') return <br key={i} />;
      return <p key={i} className="text-gray-700 leading-relaxed">{line}</p>;
    });
  };

  const canRetry = !loading && countdown === 0;

  return (
    <div className="bg-gradient-to-br from-violet-50 to-indigo-50 rounded-2xl border border-violet-100 overflow-hidden">
      <div className="px-6 py-5 flex items-center justify-between border-b border-violet-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-xl flex items-center justify-center text-white text-xl">
            🤖
          </div>
          <div>
            <h2 className="font-bold text-gray-900">AI 재무 분석</h2>
            <p className="text-xs text-gray-500">Gemini AI · 누구나 이해하는 재무 설명</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {done && (
            <button
              onClick={fetchAnalysis}
              disabled={!canRetry}
              className="text-xs text-violet-500 hover:text-violet-700 underline underline-offset-2 transition-colors disabled:opacity-40"
            >
              다시 분석
            </button>
          )}
          {!done && (
            <button
              onClick={fetchAnalysis}
              disabled={!canRetry}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold
                rounded-xl shadow-sm hover:shadow-md hover:from-violet-700 hover:to-indigo-700
                disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>분석 중...</span>
                </>
              ) : countdown > 0 ? (
                <span>{countdown}초 후 재시도 가능</span>
              ) : (
                <>
                  <span>✨</span>
                  <span>AI 분석 시작</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="px-6 py-5">
        {!analysis && !error && !loading && (
          <div className="text-center py-8 text-gray-400">
            <div className="text-4xl mb-3">💡</div>
            <p className="text-sm">위 버튼을 클릭하면 AI가 재무 데이터를<br />쉽고 친절하게 설명해 드립니다.</p>
          </div>
        )}

        {loading && (
          <div className="text-center py-8 text-violet-500">
            <div className="text-4xl mb-3 animate-bounce">🤔</div>
            <p className="text-sm font-medium">재무 데이터를 분석하고 있어요...</p>
            <p className="text-xs text-gray-400 mt-1">10~20초 정도 소요될 수 있습니다.</p>
          </div>
        )}

        {error && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm">
            <p className="font-semibold text-amber-800 mb-1">
              {countdown > 0 ? '⏳ API 사용 한도 초과' : '⚠️ 오류 발생'}
            </p>
            <p className="text-amber-700">{error}</p>
            {countdown > 0 && (
              <div className="mt-3">
                <div className="flex items-center gap-2 text-amber-700 font-medium">
                  <span className="text-xl font-bold tabular-nums">{countdown}</span>
                  <span className="text-xs">초 후 버튼이 활성화됩니다</span>
                </div>
                <div className="mt-2 h-1.5 bg-amber-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all duration-1000"
                    style={{ width: `${(countdown / 60) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-amber-600 mt-2">
                  💡 Gemini 무료 티어는 분당 요청 수 제한이 있어요. 잠시 후 자동으로 활성화됩니다.
                </p>
              </div>
            )}
            {countdown === 0 && !loading && (
              <button
                onClick={fetchAnalysis}
                className="mt-3 text-amber-700 hover:text-amber-900 underline text-xs font-medium"
              >
                다시 시도
              </button>
            )}
          </div>
        )}

        {analysis && (
          <div className="prose prose-sm max-w-none">
            {renderMarkdown(analysis)}
          </div>
        )}
      </div>
    </div>
  );
}
