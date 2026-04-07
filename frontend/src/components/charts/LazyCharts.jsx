import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

export function WeeklyStockChart({ weeklyInventory, yAxisTicks }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={weeklyInventory} margin={{ top: 10, right: 18, left: -8, bottom: 0 }}>
        <defs>
          <linearGradient id="stockFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" stopOpacity={0.34} />
            <stop offset="100%" stopColor="#34d399" stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="4 6" stroke="#dbe4ee" vertical={false} />
        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
        <YAxis axisLine={false} tickLine={false} ticks={yAxisTicks} tick={{ fill: '#94a3b8', fontSize: 12 }} width={40} />
        <Tooltip
          cursor={{ stroke: '#94a3b8', strokeDasharray: '4 4' }}
          contentStyle={{
            borderRadius: '12px',
            border: '1px solid #dbe4ee',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
            color: '#334155',
          }}
        />
        <Area
          type="monotone"
          dataKey="units"
          stroke="#16a34a"
          strokeWidth={3}
          fill="url(#stockFill)"
          dot={false}
          activeDot={{ r: 5, fill: '#16a34a', stroke: '#ffffff', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function CategoryStockBarChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 10, left: 0, bottom: 4 }}>
        <CartesianGrid strokeDasharray="4 6" stroke="#dbe4ee" vertical={false} />
        <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
        <Tooltip
          formatter={(value) => [`${value} units`, 'Stock']}
          contentStyle={{
            borderRadius: '12px',
            border: '1px solid #dbe4ee',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
          }}
        />
        <Bar dataKey="stock" radius={[8, 8, 0, 0]} fill="#16a34a" />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function StockSharePieChart({ selectedBrandPieData, selectedBrandPieColors, selectedBrandTotalStock }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={selectedBrandPieData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={98}
          innerRadius={52}
          paddingAngle={2}
        >
          {selectedBrandPieData.map((entry, index) => (
            <Cell key={entry.name} fill={selectedBrandPieColors[index % selectedBrandPieColors.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value, name) => {
            const percent = selectedBrandTotalStock > 0 ? ((Number(value) / selectedBrandTotalStock) * 100).toFixed(1) : '0.0'
            return [`${value} units (${percent}%)`, name]
          }}
          contentStyle={{
            borderRadius: '12px',
            border: '1px solid #dbe4ee',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
          }}
        />
        <Legend wrapperStyle={{ fontSize: '11px' }} />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function RevenueByDayChart({ revenueDaySeries }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={revenueDaySeries} margin={{ top: 8, right: 10, left: 0, bottom: 4 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="4 6" stroke="#dbe4ee" vertical={false} />
        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
        <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Revenue']} />
        <Area type="monotone" dataKey="revenue" stroke="#0284c7" strokeWidth={3} fill="url(#revenueFill)" />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function RevenueByTransactionChart({ revenueTransactionsChartData }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={revenueTransactionsChartData} margin={{ top: 8, right: 10, left: 0, bottom: 4 }}>
        <defs>
          <linearGradient id="revenueTxnFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#14b8a6" stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="4 6" stroke="#dbe4ee" vertical={false} />
        <XAxis dataKey="txn" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
        <Tooltip formatter={(value, _, payload) => [`$${Number(value).toLocaleString()}`, payload?.payload?.label ?? 'Transaction']} />
        <Area type="monotone" dataKey="revenue" stroke="#0f766e" strokeWidth={3} fill="url(#revenueTxnFill)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function RevenueByBrandPieChart({ revenueByBrand, brandColorMap }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={revenueByBrand} dataKey="amount" nameKey="brand" cx="50%" cy="50%" outerRadius={100} innerRadius={50}>
          {revenueByBrand.map((entry) => (
            <Cell key={entry.brand} fill={brandColorMap[entry.brand] ?? '#64748b'} />
          ))}
        </Pie>
        <Tooltip formatter={(value, name) => [`$${Number(value).toLocaleString()}`, name]} />
        <Legend wrapperStyle={{ fontSize: '11px' }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
