import SearchBar from '@/components/SearchBar';
import { getCorpsFromFile } from '@/lib/getCorps';

export default function HomePage() {
  const corps = getCorpsFromFile();

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="border-b border-white/60 bg-white/70 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center">
          <a href="/" className="flex items-center gap-2 font-bold text-xl text-gray-900">
            <span className="text-2xl">📊</span>
            <span>재무 데이터 분석</span>
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
          <span>OpenDART</span>
          <span className="text-blue-300">•</span>
          <span>AI 분석</span>
          <span className="text-blue-300">•</span>
          <span>누구나 쉽게</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4 leading-tight">
          기업 재무 데이터를<br />
          <span className="text-blue-600">쉽고 명확하게</span>
        </h1>
        <p className="text-lg text-gray-500 mb-10 max-w-lg mx-auto">
          회사 이름을 검색하면 재무 차트와 AI 분석을 바로 확인할 수 있어요.
        </p>

        <div className="flex justify-center">
          <SearchBar corps={corps} />
        </div>

        <p className="mt-4 text-sm text-gray-400">
          총 <span className="font-semibold text-gray-600">{corps.length.toLocaleString()}</span>개 기업 데이터 수록
        </p>
      </section>

      {/* Quick Examples */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <p className="text-center text-sm text-gray-400 mb-4">인기 검색 기업</p>
        <div className="flex flex-wrap justify-center gap-2">
          {[
            { name: '삼성전자', code: '00126380' },
            { name: 'SK하이닉스', code: '00164779' },
            { name: '현대자동차', code: '00164742' },
            { name: 'NAVER', code: '00266961' },
            { name: '카카오', code: '00258801' },
            { name: 'LG전자', code: '00401731' },
          ].map((item) => (
            <a
              key={item.code}
              href={`/company/${item.code}`}
              className="px-4 py-2 rounded-full bg-white border border-gray-200 text-sm text-gray-700
                hover:border-blue-400 hover:text-blue-600 hover:shadow-sm transition-all duration-150"
            >
              {item.name}
            </a>
          ))}
        </div>
      </section>

      {/* Feature Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              icon: '🔍',
              title: '실시간 검색',
              desc: '3,864개 공시 기업을 빠르게 검색하고 corp_code를 즉시 확인하세요.',
            },
            {
              icon: '📈',
              title: '직관적 차트',
              desc: '재무상태표와 손익계산서를 3개년 비교 차트로 한눈에 파악하세요.',
            },
            {
              icon: '🤖',
              title: 'AI 분석',
              desc: 'Gemini AI가 복잡한 재무 데이터를 누구나 이해할 수 있는 말로 설명해 드려요.',
            },
          ].map((f) => (
            <div key={f.title} className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white shadow-sm">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-gray-900 mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
