import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { CHART_COLORS, type PieChartData } from '../utils'

const AXIS_TICK = { fill: 'currentColor', fontSize: 12, fontWeight: 500 }
const GRID_STROKE = 'rgba(128, 128, 128, 0.25)'
const CHART_HEIGHT = 300

type TooltipPayload = {
  name?: string
  value?: number
  payload?: Record<string, string | number>
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: TooltipPayload[]
  label?: string
}) {
  if (!active || !payload?.length) return null

  const item = payload[0]

  return (
    <div className="rounded-md border-2 border-primary bg-background p-3 shadow-lg">
      <p className="font-semibold text-foreground">{label ?? item.name}</p>
      <p className="text-sm text-foreground">
        Quantidade: {Number(item.value ?? 0).toLocaleString('pt-BR')}
      </p>
    </div>
  )
}

function renderPieLabel({ name, percent }: { name?: string; percent?: number }) {
  const percentage = (percent ?? 0) * 100

  return percentage > 1 ? `${name}: ${percentage.toFixed(2)}%` : null
}

type StatsPieChartProps = {
  data: PieChartData[]
  colors?: readonly string[]
}

export function StatsPieChart({ data, colors = CHART_COLORS }: StatsPieChartProps) {
  return (
    <div className="text-foreground">
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={renderPieLabel}
            outerRadius={100}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

type StatsBarChartProps = {
  data: Array<Record<string, string | number>>
  categoryKey: 'uf' | 'ddd'
  color?: string
}

export function StatsBarChart({ data, categoryKey, color = CHART_COLORS[0] }: StatsBarChartProps) {
  return (
    <div className="text-foreground">
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
          <XAxis dataKey={categoryKey} tick={AXIS_TICK} stroke={GRID_STROKE} />
          <YAxis tick={AXIS_TICK} stroke={GRID_STROKE} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(128, 128, 128, 0.12)' }} />
          <Bar dataKey="quantidade" fill={color} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
