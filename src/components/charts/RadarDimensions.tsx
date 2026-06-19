import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts'
import type { Dimension, RankingResult } from '@/domain/types'
import { DIMENSIONS } from '@/domain/types'

export function RadarDimensions({ result }: { result: RankingResult }) {
  const data = DIMENSIONS.map((dim: Dimension) => ({
    dimension: dim,
    value: result.dimensionScores[dim],
  }))

  return (
    <ResponsiveContainer width="100%" height={240}>
      <RadarChart data={data} outerRadius="70%">
        <PolarGrid stroke="#e2e8f0" />
        <PolarAngleAxis
          dataKey="dimension"
          tick={{ fill: '#475569', fontSize: 12 }}
        />
        <Radar
          dataKey="value"
          stroke="#2056eb"
          fill="#2056eb"
          fillOpacity={0.25}
        />
      </RadarChart>
    </ResponsiveContainer>
  )
}
