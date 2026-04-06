import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AnalyzeRequest } from '@/lib/types';

// Models tried in order — fall back when one returns 429
const MODEL_FALLBACK_ORDER = [
  'gemini-2.5-flash',       // current stable (best price-performance)
  'gemini-2.5-flash-lite',  // fastest / cheapest in 2.5 family
  'gemini-2.0-flash',       // previous generation (deprecated but still active)
  'gemini-2.0-flash-lite',  // lightest fallback
];

function parseRetrySeconds(errorMessage: string): number | null {
  const match = errorMessage.match(/retry in ([\d.]+)s/i);
  if (match) return Math.ceil(parseFloat(match[1]));
  return null;
}

function is429(error: unknown): boolean {
  if (error instanceof Error) {
    return error.message.includes('429') || error.message.toLowerCase().includes('quota');
  }
  return false;
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Gemini API 키가 설정되지 않았습니다.' },
      { status: 500 }
    );
  }

  let body: AnalyzeRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '잘못된 요청입니다.' }, { status: 400 });
  }

  const { companyName, bsns_year, reprt_code, fsDiv, items } = body;

  if (!companyName || !items || items.length === 0) {
    return NextResponse.json(
      { error: '분석할 데이터가 없습니다.' },
      { status: 400 }
    );
  }

  const reportLabel: Record<string, string> = {
    '11011': '사업보고서',
    '11012': '반기보고서',
    '11013': '1분기보고서',
    '11014': '3분기보고서',
  };

  const filtered = items.filter((i) => i.fs_div === fsDiv);
  const formatAmt = (val: string) => {
    if (!val || val === '-') return '정보없음';
    const num = parseFloat(val.replace(/,/g, ''));
    if (isNaN(num)) return val;
    const trillion = Math.abs(num) / 1_000_000_000_000;
    if (trillion >= 1) return `${trillion.toFixed(1)}조 원`;
    const billion = Math.abs(num) / 100_000_000;
    return `${billion.toFixed(0)}억 원`;
  };

  const dataLines = filtered.map((item) => {
    const parts = [`계정: ${item.account_nm}`, `당기(${item.thstrm_nm}): ${formatAmt(item.thstrm_amount)}`];
    if (item.frmtrm_amount) parts.push(`전기: ${formatAmt(item.frmtrm_amount)}`);
    if (item.bfefrmtrm_amount) parts.push(`전전기: ${formatAmt(item.bfefrmtrm_amount)}`);
    return parts.join(', ');
  });

  const prompt = `당신은 친절한 금융 전문가입니다. 아래 ${companyName}의 ${bsns_year}년 ${reportLabel[reprt_code] ?? reprt_code} (${fsDiv === 'CFS' ? '연결재무제표' : '개별재무제표'}) 데이터를 초등학생도 이해할 수 있을 만큼 쉽게 분석해 주세요.

재무 데이터:
${dataLines.join('\n')}

분석 시 다음 항목을 포함해 주세요:
1. **전체 요약**: 회사의 전반적인 재무 상태를 2~3문장으로 설명
2. **성장성**: 매출과 이익이 늘었는지 줄었는지 쉽게 설명
3. **안정성**: 빚이 많은지 적은지, 회사가 안전한지 설명
4. **수익성**: 얼마나 잘 벌고 있는지 (영업이익률 등)
5. **주목할 점**: 투자자나 일반인이 관심 가져야 할 긍정적/부정적 요소
6. **쉬운 비유**: 위 내용을 일상적인 비유로 한 번 더 설명

한국어로 답변하며, 전문 용어는 반드시 괄호 안에 쉬운 설명을 추가해 주세요.`;

  const genAI = new GoogleGenerativeAI(apiKey);
  let lastError: Error | null = null;
  let retrySeconds: number | null = null;

  for (const modelName of MODEL_FALLBACK_ORDER) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      return NextResponse.json({ analysis: text, model: modelName });
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (is429(error)) {
        if (!retrySeconds) {
          retrySeconds = parseRetrySeconds(lastError.message);
        }
        // Try next model
        continue;
      }
      // Non-quota error — stop immediately
      break;
    }
  }

  // All models failed
  console.error('All Gemini models failed:', lastError?.message);

  if (retrySeconds) {
    return NextResponse.json(
      {
        error: `API 사용량 한도에 도달했습니다. 약 ${retrySeconds}초 후에 다시 시도해 주세요.`,
        retryAfter: retrySeconds,
      },
      { status: 429 }
    );
  }

  return NextResponse.json(
    { error: `AI 분석 중 오류가 발생했습니다: ${lastError?.message ?? '알 수 없는 오류'}` },
    { status: 500 }
  );
}
