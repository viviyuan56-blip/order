import { useState, useMemo } from 'react'
import { useAppContext } from '../../context/AppContext'
import {
  Search, Download, UserPlus, UserMinus, ChevronDown,
  Users, CheckCircle, AlertCircle, Zap
} from 'lucide-react'
import {
  TODAY, Session, SESSION_LABELS
} from '../../data/mockData'

const SESSIONS: Session[] = ['breakfast', 'lunch', 'dinner']

export function OrderDashboard() {
  const { students, classes, orders, meals, schedule, addOrder, cancelOrder } = useAppContext()
  const [selectedDate, setSelectedDate] = useState(TODAY)
  const [selectedClass, setSelectedClass] = useState('all')
  const [activeSession, setActiveSession] = useState<Session>('lunch')
  const [searchName, setSearchName] = useState('')
  const [toast, setToast] = useState('')
  const [selectedMealFilter, setSelectedMealFilter] = useState<string | null>(null) // si.id to filter by meal
  const [inviteModal, setInviteModal] = useState(false)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const daySchedules = schedule.filter(
    s => s.date === selectedDate && s.session === activeSession && s.status !== 'unpublished'
  )

  // Students matching class+search filters
  const baseStudents = students.filter(s => {
    const matchClass = selectedClass === 'all' || s.classId === selectedClass
    const matchName = !searchName || s.name.includes(searchName)
    return matchClass && matchName
  })

  // Get active order for a student on this date+session
  const getStudentOrder = (studentId: string) =>
    orders.find(o =>
      o.studentId === studentId &&
      o.date === selectedDate &&
      o.session === activeSession &&
      o.status !== 'cancelled'
    )

  // Per-meal order count
  const getMealOrderCount = (siId: string) =>
    orders.filter(o =>
      o.scheduleItemId === siId &&
      o.date === selectedDate &&
      o.status !== 'cancelled'
    ).length

  // Total stats across all schedules
  const totalOrdered = students.filter(s => !!getStudentOrder(s.id)).length
  const totalStudents = students.length
  const orderRate = totalStudents > 0 ? Math.round((totalOrdered / totalStudents) * 100) : 0
  const totalRemaining = daySchedules.reduce((sum, si) => sum + si.remaining, 0)

  // Filter students by selected meal
  const filteredStudents = useMemo(() => {
    let result = baseStudents
    if (selectedMealFilter) {
      const si = daySchedules.find(s => s.id === selectedMealFilter)
      if (si) {
        result = result.filter(s => {
          const order = getStudentOrder(s.id)
          return order && order.scheduleItemId === selectedMealFilter
        })
      }
    }
    return result
  }, [baseStudents, selectedMealFilter, orders, selectedDate, activeSession])

  // Group by class
  const groupedByClass = useMemo(() => {
    const groups: Record<string, typeof students> = {}
    filteredStudents.forEach(s => {
      if (!groups[s.classId]) groups[s.classId] = []
      groups[s.classId].push(s)
    })
    return Object.entries(groups).map(([classId, stus]) => ({
      cls: classes.find(c => c.id === classId),
      students: stus.sort((a, b) => {
        // ordered first
        const aOrdered = !!getStudentOrder(a.id)
        const bOrdered = !!getStudentOrder(b.id)
        if (aOrdered && !bOrdered) return -1
        if (!aOrdered && bOrdered) return 1
        return 0
      })
    }))
  }, [filteredStudents, orders, selectedDate, activeSession])

  const handleBatchInvite = () => {
    setInviteModal(false)
    showToast(`链接已复制，请去微信发送给 ${unorderedCount} 位家长`)
  }

  const handleExport = () => showToast('正在生成导出文件...')

  const dateOptions = [
    '2026-03-23','2026-03-24','2026-03-25','2026-03-26','2026-03-27',
    '2026-03-28','2026-03-29','2026-03-30','2026-03-31'
  ]

  const unorderedCount = baseStudents.filter(s => !getStudentOrder(s.id)).length

  return (
    <div className="flex flex-col">
      {/* ① Date + Session selector */}
      <div className="bg-white border-b border-gray-100 px-4 py-3 space-y-3">
        {/* Date selector */}
        <div className="flex items-center gap-2">
          <span className="text-gray-500 flex-shrink-0" style={{ fontSize: 13 }}>日期</span>
          <div className="flex gap-1.5 overflow-x-auto flex-1 pb-0.5">
            {dateOptions.map(d => {
              const date = new Date(d)
              const isToday = d === TODAY
              const dow = date.getDay()
              const dowLabel = isToday ? '今天' : `周${['日','一','二','三','四','五','六'][dow]}`
              const isWeekend = dow === 0 || dow === 6
              return (
                <button
                  key={d}
                  onClick={() => { setSelectedDate(d); setSelectedMealFilter(null) }}
                  className={`flex-shrink-0 flex flex-col items-center px-2.5 py-1.5 rounded-xl border transition-colors ${
                    selectedDate === d
                      ? 'border-orange-400 bg-orange-50'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <span className={`${selectedDate === d ? 'text-orange-600' : isWeekend ? 'text-purple-400' : 'text-gray-500'}`} style={{ fontSize: 11 }}>
                    {dowLabel}
                  </span>
                  <span className={`${selectedDate === d ? 'text-orange-600' : isWeekend ? 'text-purple-500' : 'text-gray-800'}`} style={{ fontSize: 14, fontWeight: selectedDate === d ? 600 : 400 }}>
                    {date.getDate()}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Session tabs */}
        <div className="flex gap-0 border border-gray-200 rounded-xl overflow-hidden">
          {SESSIONS.map(s => (
            <button
              key={s}
              onClick={() => { setActiveSession(s); setSelectedMealFilter(null) }}
              className={`flex-1 py-2 text-center transition-colors ${
                activeSession === s ? 'bg-orange-500 text-white' : 'bg-white text-gray-500'
              }`}
              style={{ fontSize: 13 }}
            >
              {SESSION_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      {/* ② Dashboard: Global Metrics */}
      <div className="bg-white border-b border-gray-100 px-4 py-3">
        {daySchedules.length === 0 ? (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center text-gray-400" style={{ fontSize: 13 }}>
            当日 {SESSION_LABELS[activeSession]} 暂无排餐
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-orange-50 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <CheckCircle size={13} className="text-orange-500" />
                <span className="text-gray-500" style={{ fontSize: 11 }}>已订人数</span>
              </div>
              <p className="text-orange-500" style={{ fontSize: 20, fontWeight: 700 }}>{totalOrdered}</p>
              <p className="text-gray-400" style={{ fontSize: 11 }}>/ {totalStudents} 人</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Users size={13} className="text-blue-500" />
                <span className="text-gray-500" style={{ fontSize: 11 }}>订餐率</span>
              </div>
              <p className="text-blue-500" style={{ fontSize: 20, fontWeight: 700 }}>{orderRate}%</p>
              <p className="text-gray-400" style={{ fontSize: 11 }}>
                {unorderedCount > 0 ? `${unorderedCount}人未订` : '全员已订'}
              </p>
            </div>
            <div className="bg-green-50 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <AlertCircle size={13} className="text-green-500" />
                <span className="text-gray-500" style={{ fontSize: 11 }}>剩余库存</span>
              </div>
              <p className="text-green-500" style={{ fontSize: 20, fontWeight: 700 }}>{totalRemaining}</p>
              <p className="text-gray-400" style={{ fontSize: 11 }}>份可订</p>
            </div>
          </div>
        )}
      </div>

      {/* ③ Menu Filter Cards */}
      {daySchedules.length > 0 && (
        <div className="bg-white border-b border-gray-100 px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-600" style={{ fontSize: 13, fontWeight: 500 }}>
              点击餐品卡片筛选名单
            </span>
            {selectedMealFilter && (
              <button
                onClick={() => setSelectedMealFilter(null)}
                className="text-orange-500 border border-orange-200 rounded-full px-3 py-1"
                style={{ fontSize: 12 }}
              >
                显示全部
              </button>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {daySchedules.map((si, idx) => {
              const meal = meals.find(m => m.id === si.mealId)
              const count = getMealOrderCount(si.id)
              const pct = si.capacity > 0 ? (si.capacity - si.remaining) / si.capacity : 0
              const isSelected = selectedMealFilter === si.id
              return (
                <button
                  key={si.id}
                  onClick={() => setSelectedMealFilter(isSelected ? null : si.id)}
                  className={`flex-shrink-0 w-36 rounded-xl border-2 p-3 text-left transition-all ${
                    isSelected
                      ? 'border-orange-400 bg-orange-50 shadow-sm'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {meal?.coverImage
                        ? <img src={meal.coverImage} className="w-full h-full object-cover" alt={meal?.name} />
                        : <span style={{ fontSize: 18 }}>{meal?.emoji || '🍱'}</span>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-800 truncate" style={{ fontSize: 12, fontWeight: 500 }}>{meal?.name}</p>
                      <div className="flex items-center gap-1">
                        {idx === 0 && <span className="bg-orange-100 text-orange-500 rounded-full px-1" style={{ fontSize: 9 }}>主</span>}
                        <span
                          className={`rounded-full px-1 ${meal?.mealType === 'single' ? 'bg-blue-50 text-blue-500' : 'bg-orange-50 text-orange-400'}`}
                          style={{ fontSize: 9 }}
                        >
                          {meal?.mealType === 'single' ? '单品' : '套餐'}
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div className="mb-1.5">
                    <div className="flex items-center justify-between mb-1">
                      <span className={`${isSelected ? 'text-orange-600' : 'text-gray-700'}`} style={{ fontSize: 13, fontWeight: 700 }}>{count}</span>
                      <span className="text-gray-400" style={{ fontSize: 10 }}>/{si.capacity}人</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${si.remaining <= 5 ? 'bg-red-400' : isSelected ? 'bg-orange-400' : 'bg-gray-300'}`}
                        style={{ width: `${Math.min(pct * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                  {si.remaining <= 5 && (
                    <p className="text-red-500" style={{ fontSize: 9 }}>库存告急 剩{si.remaining}份</p>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* ④ Search/Filter + Batch Action */}
      <div className="bg-white border-b border-gray-100 px-4 py-3 space-y-2">
        <div className="flex gap-2">
          <div className="relative">
            <select
              value={selectedClass}
              onChange={e => setSelectedClass(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 bg-white text-gray-700 outline-none appearance-none pr-7"
              style={{ fontSize: 13 }}
            >
              <option value="all">全部班级</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          <div className="relative flex-1">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={searchName}
              onChange={e => setSearchName(e.target.value)}
              placeholder="搜索姓名"
              className="w-full border border-gray-200 rounded-xl pl-8 pr-3 py-2 outline-none"
              style={{ fontSize: 13 }}
            />
          </div>
          <button onClick={handleExport} className="flex items-center gap-1 border border-gray-200 rounded-xl px-3 py-2 text-gray-600">
            <Download size={14} />
          </button>
        </div>

        {/* Batch invite button */}
        {daySchedules.length > 0 && unorderedCount > 0 && !selectedMealFilter && (
          <button
            onClick={() => setInviteModal(true)}
            className="w-full flex items-center justify-center gap-2 border border-dashed border-orange-300 text-orange-500 rounded-xl py-2"
            style={{ fontSize: 13 }}
          >
            <Zap size={13} />
            一键邀请 {unorderedCount} 位家长订餐
          </button>
        )}
      </div>

      {/* ⑤ User List - grouped by class */}
      <div className="px-4 pb-4 pt-2 space-y-4">
        {groupedByClass.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <p style={{ fontSize: 14 }}>未找到符合条件的学员</p>
          </div>
        ) : (
          groupedByClass.map(({ cls, students: clsStudents }) => {
            const clsOrdered = clsStudents.filter(s => !!getStudentOrder(s.id)).length
            return (
              <div key={cls?.id || 'unknown'}>
                {/* Class header */}
                <div className="flex items-center justify-between mb-2 px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-700" style={{ fontSize: 13, fontWeight: 600 }}>{cls?.name || '未知班级'}</span>
                    <span className="text-gray-400 bg-gray-100 rounded-full px-2 py-0.5" style={{ fontSize: 11 }}>
                      {clsOrdered}/{clsStudents.length} 已订
                    </span>
                  </div>
                  {/* Class booking progress */}
                  <div className="flex items-center gap-1">
                    <div className="h-1.5 w-16 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-orange-400 rounded-full"
                        style={{ width: clsStudents.length > 0 ? `${(clsOrdered / clsStudents.length) * 100}%` : '0%' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Students in class */}
                <div className="space-y-2">
                  {clsStudents.map(student => {
                    const order = getStudentOrder(student.id)
                    const orderedMeal = order ? meals.find(m => m.id === order.mealId) : null
                    return (
                        <div key={student.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-gray-50">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${order ? 'bg-orange-100 text-orange-600' : 'bg-gray-200 text-gray-500'}`} style={{ fontSize: 13 }}>
                            {student.name.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-gray-900 font-medium" style={{ fontSize: 14 }}>{student.name}</span>
                              {order && <span className="bg-green-100 text-green-600 rounded-md px-1.5 py-0.5" style={{ fontSize: 10 }}>已订</span>}
                            </div>
                            {order ? (
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-gray-600 truncate" style={{ fontSize: 12 }}>{orderedMeal?.name || order.mealName}</span>
                                <span className="text-orange-500 flex-shrink-0" style={{ fontSize: 12 }}>¥{order.amount}</span>
                              </div>
                            ) : (
                              <span className="text-gray-400" style={{ fontSize: 12 }}>等待家长订餐</span>
                            )}
                          </div>
                        </div>
                    )
                  })}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Invite confirm modal */}
      {inviteModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => setInviteModal(false)} />
          <div className="relative bg-white w-full max-w-[430px] rounded-t-2xl p-5 space-y-4">
            <p className="text-gray-900" style={{ fontSize: 16, fontWeight: 600 }}>一键邀请家长订餐</p>
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
              <p className="text-gray-700" style={{ fontSize: 14 }}>
                将生成邀请链接，并跳转至微信发送给 <span className="text-orange-600" style={{ fontWeight: 600 }}>{unorderedCount} 位</span>未订餐学员的家长。
              </p>
              <div className="bg-white border text-gray-500 border-gray-200 rounded-lg p-2 mt-2" style={{ fontSize: 12 }}>
                “各位家长好，今日订餐已开启，请点击以下链接快速为孩子订餐：[专属订餐链接]”
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setInviteModal(false)}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-500"
                style={{ fontSize: 14 }}
              >
                取消
              </button>
              <button
                onClick={handleBatchInvite}
                className="flex-[2] py-3 rounded-xl bg-orange-500 text-white"
                style={{ fontSize: 14, fontWeight: 500 }}
              >
                生成链接并去微信粘贴
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-5 py-2.5 rounded-full z-50 whitespace-nowrap" style={{ fontSize: 13 }}>
          ✓ {toast}
        </div>
      )}
    </div>
  )
}
