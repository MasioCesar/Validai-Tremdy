import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'
import type { RankingResult } from '@/domain/types'

export function RankingBar({ results }: { results: RankingResult[] }) {
  const data = results.map((r) => ({
    name: r.projectName,
    score: Math.round(r.closeness * 100),
    rank: r.rank,
  }))

  return (
    <ResponsiveContainer width="100%" height={Math.max(180, data.length * 56)}>
      <BarChart layout="vertical" data={data} margin={{ left: 8, right: 36 }}>
        <CartesianGrid horizontal={false} stroke="#eef2f7" />
        <XAxis type="number" domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 12 }} />
        <YAxis
          type="category"
          dataKey="name"
          width={110}
          tick={{ fill: '#334155', fontSize: 13 }}
        />
        <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={22}>
          {data.map((d, i) => (
            <Cell key={d.name} fill={i === 0 ? '#1a45d8' : '#6094fa'} />
          ))}
          <LabelList dataKey="score" position="right" fill="#475569" fontSize={12} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
