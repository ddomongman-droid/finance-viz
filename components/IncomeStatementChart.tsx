'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { FinancialItem } from '@/lib/types';
import { getIncomeStatementData, formatKRW } from '@/lib/utils';

interface Props {
  items: FinancialItem[];
}

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-semibold text-gray-800 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm inline-block" style={{ background: p.color }} />
          <span className="text-gray-600">{p.name}:</span>
          <span className="font-medium text-gray-900">{formatKRW(p.value * 1_000_000_000_000)}</span>
        </div>
      ))}
    </div>
  );
};

export default function IncomeStatementChart({ items }: Props) {
  const data = getIncomeStatementData(items);

  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
        손익계산서 데이터가 없습니다.
      </div>
    );
  }

  const hasBfe = data.some((d) => d?.전전기 !== undefined);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="name" tick={{ fontSize: 13 }} />
        <YAxis
          tickFormatter={(v) => `${v}조`}
          tick={{ fontSize: 11 }}
          width={50}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        {hasBfe && (
          <Bar dataKey="전전기" fill="#bbf7d0" radius={[4, 4, 0, 0]} />
        )}
        <Bar dataKey="전기" fill="#6ee7b7" radius={[4, 4, 0, 0]} />
        <Bar dataKey="당기" fill="#10b981" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
