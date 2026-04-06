import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const corp_code = searchParams.get('corp_code');
  const bsns_year = searchParams.get('bsns_year');
  const reprt_code = searchParams.get('reprt_code');

  if (!corp_code || !bsns_year || !reprt_code) {
    return NextResponse.json(
      { status: '100', message: '필수 파라미터가 누락되었습니다.' },
      { status: 400 }
    );
  }

  const apiKey = process.env.OPENDART_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { status: '010', message: 'API 키가 설정되지 않았습니다.' },
      { status: 500 }
    );
  }

  const dartUrl = new URL('https://opendart.fss.or.kr/api/fnlttSinglAcnt.json');
  dartUrl.searchParams.set('crtfc_key', apiKey);
  dartUrl.searchParams.set('corp_code', corp_code);
  dartUrl.searchParams.set('bsns_year', bsns_year);
  dartUrl.searchParams.set('reprt_code', reprt_code);

  try {
    const res = await fetch(dartUrl.toString(), {
      headers: { 'Content-Type': 'application/json' },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { status: '900', message: `OpenDart API 오류: ${res.status}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('OpenDart fetch error:', error);
    return NextResponse.json(
      { status: '900', message: '데이터를 가져오는 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
