import { useState } from 'react'
import { useAppContext } from '../../context/AppContext'
import { Download, TrendingUp, ChevronDown } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts'

const MONTH_OPTIONS = [
  { value: '2026-03', label: '2026年3月' },
  { value: '2026-02', label: '2026年2月' },
  { value: '2026-01', label: '2026年1月' },
]

const CHART_COLORS = ['#F97316','#3B82F6','#22C55E','#8B5CF6']

export function BillManagement() {
  const { orders, students, classes, meals } = useAppContext()
  const [selectedMonth, setSelectedMonth] = useState('2026-03')
  const [selectedClass, setSelectedClass] = useState('all')
  const [chartType, setChartType] = useState<'bar' | 'pie'>('bar')
  const [toast, setToast] = useState('')

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2000)
  }

  const monthOrders = orders.filter(o =>
    o.date.startsWith(selectedMonth) &&
    o.status !== 'cancelled' &&
    (selectedClass === 'all' || students.find(s => s.id === o.studentId)?.classId === selectedClass)
  )

  const totalRevenue = monthOrders.reduce((sum, o) => sum + o.amount, 0)
  const totalOrders = monthOrders.length
  const avgPerOrder = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(1) : '0'
  const uniqueStudents = new Set(monthOrders.map(o => o.studentId)).size

  // Per-class stats for bar chart
  const classStats = classes.map(cls => {
    const classOrders = monthOrders.filter(o => students.find(s => s.id === o.studentId)?.classId === cls.id)
    return {
      name: cls.name.replace('班', ''),
      金额: classOrders.reduce((sum, o) => sum + o.amount, 0),
      人次: classOrders.length,
    }
  })

  // Per-meal stats for pie
  const mealStats = (() => {
    const map: Record<string, number> = {}
    monthOrders.forEach(o => {
      map[o.mealId] = (map[o.mealId] || 0) + 1
    })
    return Object.entries(map).map(([id, count], i) => ({
      id,
      name: meals.find(m => m.id === id)?.name.replace('套餐', '') || id,
      value: count,
      fill: CHART_COLORS[i % CHART_COLORS.length],
    })).sort((a, b) => b.value - a.value).slice(0, 4)
  })()

  // Weekly trend - use distinct key name to avoid Recharts internal key collision
  const weeklyData = [
    { week: '第1周', 趋势: 542 },
    { week: '第2周', 趋势: 618 },
    { week: '第3周', 趋势: 587 },
    { week: '第4周', 趋势: monthOrders.filter(o => o.date >= '2026-03-23').reduce((sum, o) => sum + o.amount, 0) },
  ]

  // Student bill list
  const studentBills = students
    .filter(s => selectedClass === 'all' || s.classId === selectedClass)
    .map(s => {
      const sOrders = monthOrders.filter(o => o.studentId === s.id)
      return {
        ...s,
        totalAmount: sOrders.reduce((sum, o) => sum + o.amount, 0),
        orderCount: sOrders.length,
        cls: classes.find(c => c.id === s.classId),
      }
    })
    .filter(s => s.orderCount > 0)
    .sort((a, b) => b.totalAmount - a.totalAmount)

  return (
    <div className="p-4 space-y-4">
      {/* Filter bar */}
      <div className="flex gap-2">
        <div className="relative">
          <select
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 bg-white text-gray-700 outline-none appearance-none pr-8"
            style={{ fontSize: 13 }}
          >
            {MONTH_OPTIONS.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
          <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
        <div className="relative">
          <select
            value={selectedClass}
            onChange={e => setSelectedClass(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 bg-white text-gray-700 outline-none appearance-none pr-8"
            style={{ fontSize: 13 }}
          >
            <option value="all">全部班级</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
        <button
          onClick={() => showToast('正在生成对账单...')}
          className="ml-auto flex items-center gap-1 border border-orange-300 text-orange-500 rounded-xl px-3 py-2"
          style={{ fontSize: 13 }}
        >
          <Download size={13} />导出
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <p className="text-gray-500 mb-1" style={{ fontSize: 12 }}>月度总收入</p>
          <p className="text-orange-500" style={{ fontSize: 22, fontWeight: 700 }}>¥{totalRevenue}</p>
          <div className="flex items-center gap-1 mt-1">
            <TrendingUp size={11} className="text-green-500" />
            <span className="text-green-500" style={{ fontSize: 11 }}>较上月+8.3%</span>
          </div>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <p className="text-gray-500 mb-1" style={{ fontSize: 12 }}>订单总笔数</p>
          <p className="text-gray-900" style={{ fontSize: 22, fontWeight: 700 }}>{totalOrders}</p>
          <p className="text-gray-400 mt-1" style={{ fontSize: 11 }}>{uniqueStudents} 人参与订餐</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <p className="text-gray-500 mb-1" style={{ fontSize: 12 }}>单均消费</p>
          <p className="text-gray-900" style={{ fontSize: 22, fontWeight: 700 }}>¥{avgPerOrder}</p>
          <p className="text-gray-400 mt-1" style={{ fontSize: 11 }}>元/笔</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <p className="text-gray-500 mb-1" style={{ fontSize: 12 }}>未订天数</p>
          <p className="text-amber-500" style={{ fontSize: 22, fontWeight: 700 }}>3</p>
          <p className="text-gray-400 mt-1" style={{ fontSize: 11 }}>全班有缺单天</p>
        </div>
      </div>

      {/* Chart section */}
      <div className="bg-white border border-gray-100 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-gray-900" style={{ fontSize: 14, fontWeight: 500 }}>收入分析</span>
          <div className="flex border border-gray-200 rounded-full overflow-hidden">
            <button
              onClick={() => setChartType('bar')}
              className={`px-3 py-1 transition-colors ${chartType === 'bar' ? 'bg-orange-500 text-white' : 'text-gray-500'}`}
              style={{ fontSize: 12 }}
            >按班级</button>
            <button
              onClick={() => setChartType('pie')}
              className={`px-3 py-1 transition-colors ${chartType === 'pie' ? 'bg-orange-500 text-white' : 'text-gray-500'}`}
              style={{ fontSize: 12 }}
            >按套餐</button>
          </div>
        </div>

        {chartType === 'bar' ? (
          <ResponsiveContainer key="bill-class-bar" width="100%" height={180}>
            <BarChart data={classStats} margin={{ left: -20, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9CA3AF' }} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: '1px solid #F3F4F6', fontSize: 12 }}
                formatter={(v: number) => [`¥${v}`, '金额']}
              />
              <Bar dataKey="金额" fill="#F97316" radius={[4,4,0,0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer key="bill-pie" width="100%" height={180}>
            <PieChart>
              <Pie
                data={mealStats}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                dataKey="value"
                label={({ name, percent }: { name: string; percent: number }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
                isAnimationActive={false}
              >
                {mealStats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #F3F4F6', fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Weekly trend */}
      <div className="bg-white border border-gray-100 rounded-xl p-4">
        <p className="text-gray-900 mb-3" style={{ fontSize: 14, fontWeight: 500 }}>周度趋势</p>
        <ResponsiveContainer key="bill-weekly-bar" width="100%" height={120}>
          <BarChart data={weeklyData} margin={{ left: -20, right: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#9CA3AF' }} />
            <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: '1px solid #F3F4F6', fontSize: 12 }}
              formatter={(v: number) => [`¥${v}`, '金额']}
            />
            <Bar dataKey="趋势" fill="#3B82F6" radius={[4,4,0,0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Student bill list */}
      <div className="bg-white border border-gray-100 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-gray-900" style={{ fontSize: 14, fontWeight: 500 }}>学员账单明细</span>
          <span className="text-gray-400" style={{ fontSize: 12 }}>{studentBills.length} 人</span>
        </div>
        <div className="space-y-2">
          {studentBills.map((s, i) => (
            <div key={s.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
              <span className="text-gray-400 w-5 text-right" style={{ fontSize: 12 }}>{i + 1}</span>
              <span className="text-xl">{s.avatar}</span>
              <div className="flex-1 min-w-0">
                <span className="text-gray-800" style={{ fontSize: 13, fontWeight: 500 }}>{s.name}</span>
                <span className="text-gray-400 ml-1.5" style={{ fontSize: 11 }}>{s.cls?.name}</span>
              </div>
              <div className="text-right">
                <p className="text-gray-900" style={{ fontSize: 13, fontWeight: 500 }}>¥{s.totalAmount}</p>
                <p className="text-gray-400" style={{ fontSize: 11 }}>{s.orderCount}笔</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-5 py-2.5 rounded-full z-50 whitespace-nowrap" style={{ fontSize: 13 }}>
          ✓ {toast}
        </div>
      )}
    </div>
  )
}