import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAppContext } from '../../context/AppContext'
import {
  ChevronLeft, ChevronRight, Settings, Send, AlertTriangle,
  X, Check, Plus, Clock, Users, Zap, AlertCircle
} from 'lucide-react'
import {
  Session, getDaysInMonth, TODAY, isWeekend,
  SESSION_LABELS, TAG_LABELS, calculateAbsoluteDeadline, isPastDeadline
} from '../../data/mockData'
import type { ScheduleItem } from '../../data/mockData'

const SESSIONS: Session[] = ['breakfast', 'lunch', 'dinner']
const DAY_LABELS = ['一', '二', '三', '四', '五', '六', '日']

export function ScheduleCalendar() {
  const navigate = useNavigate()
  const { meals, schedule, addScheduleItem, updateScheduleItem, publishSchedule, unpublishSchedule } = useAppContext()

  const [year, setYear] = useState(2026)
  const [month, setMonth] = useState(3)
  const [activeSession, setActiveSession] = useState<Session>('lunch')
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [showDrawer, setShowDrawer] = useState(false)
  const [showBatchModal, setShowBatchModal] = useState(false)
  const [publishToast, setPublishToast] = useState('')
  const [toastType, setToastType] = useState<'success' | 'warning'>('success')

  // Deadline Rule Defaults
  const getDeadlineDefaults = (s: Session) => {
    if (s === 'lunch') return { mode: 'before' as const, days: 1, time: '20:00' }
    if (s === 'dinner') return { mode: 'same' as const, days: 0, time: '10:00' }
    return { mode: 'before' as const, days: 1, time: '18:00' } // Breakfast or others
  }

  const showToast = (msg: string, type: 'success' | 'warning' = 'success') => {
    setPublishToast(msg)
    setToastType(type)
    setTimeout(() => setPublishToast(''), 3000)
  }

  // Drawer state for adding a NEW meal option
  const [addingNew, setAddingNew] = useState(false)
  const [drawerMealId, setDrawerMealId] = useState('')
  const [drawerCapacity, setDrawerCapacity] = useState(50)
  const [drawerDeadlineMode, setDrawerDeadlineMode] = useState<'before' | 'same'>('before')
  const [drawerDeadlineDays, setDrawerDeadlineDays] = useState(1)
  const [drawerDeadlineTime, setDrawerDeadlineTime] = useState('20:00')
  const [showQuickCreate, setShowQuickCreate] = useState(false)
  const [quickName, setQuickName] = useState('')
  const [quickPrice, setQuickPrice] = useState('')
  const [mealTypeFilter, setMealTypeFilter] = useState<'all' | 'single' | 'combo'>('all')

  const days = getDaysInMonth(year, month)

  // Get ALL schedule items for a date+session
  const getSchedulesForDay = (date: string) =>
    schedule.filter(s => s.date === date && s.session === activeSession)

  // Single item convenience
  const getScheduleForDay = (date: string) =>
    getSchedulesForDay(date)[0]

  const prevMonth = () => {
    if (month === 1) { setMonth(12); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (month === 12) { setMonth(1); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  const openDrawer = (date: string) => {
    setSelectedDate(date)
    setAddingNew(false)
    setShowQuickCreate(false)
    setQuickName('')
    setQuickPrice('')
    const sessionMeals = meals.filter(m => m.sessions.includes(activeSession))
    setDrawerMealId(sessionMeals[0]?.id || '')
    const defaults = getDeadlineDefaults(activeSession)
    setDrawerDeadlineMode(defaults.mode)
    setDrawerDeadlineDays(defaults.days)
    setDrawerDeadlineTime(defaults.time)
    setDrawerCapacity(50)
    setShowDrawer(true)
  }

  const handleQuickCreate = () => {
    if (!quickName || !quickPrice) return
    setDrawerMealId(`quick-${Date.now()}`)
    setShowQuickCreate(false)
  }

  const handleSaveNew = () => {
    if (!selectedDate || !drawerMealId) return
    const deadline = calculateAbsoluteDeadline(selectedDate, drawerDeadlineMode, drawerDeadlineDays, drawerDeadlineTime)
    
    // Risk prompt for teachers
    if (isPastDeadline(deadline)) {
      showToast('该日期已过截单时间，调整后家长可能无法下单，请知悉', 'warning')
    }

    // Generate unique ID for each meal option on the same date
    const existingCount = getSchedulesForDay(selectedDate).length
    const newItem: ScheduleItem = {
      id: `si-${selectedDate}-${activeSession}-${existingCount + 1}-${Date.now()}`,
      date: selectedDate,
      session: activeSession,
      mealId: drawerMealId,
      deadline,
      capacity: drawerCapacity,
      remaining: drawerCapacity,
      status: 'published',
    }
    addScheduleItem(newItem)
    setAddingNew(false)
    showToast('已排餐')
  }

  const handleUpdateItem = (item: ScheduleItem) => {
    updateScheduleItem(item)
    showToast('已更新')
  }

  const filteredItems = schedule.filter(s => {
    const d = new Date(s.date)
    return d.getFullYear() === year && d.getMonth() + 1 === month
  })

  // Start Date / End Date state for Batch
  const [batchStartDate, setBatchStartDate] = useState(TODAY)
  const [batchEndDate, setBatchEndDate] = useState('')
  const [batchSkipWeekend, setBatchSkipWeekend] = useState(true)
  const [batchMealIds, setBatchMealIds] = useState<string[]>([])
  const [batchCapacity, setBatchCapacity] = useState(50)
  const [batchDeadlineMode, setBatchDeadlineMode] = useState<'before' | 'same'>('before')
  const [batchDeadlineDays, setBatchDeadlineDays] = useState(1)
  const [batchDeadlineTime, setBatchDeadlineTime] = useState('20:00')
  const [batchMealTypeFilter, setBatchMealTypeFilter] = useState<'all' | 'single' | 'combo'>('all')

  const handleBatchSchedule = () => {
    if (!batchStartDate || !batchEndDate || batchMealIds.length === 0) return
    const start = new Date(batchStartDate)
    const end = new Date(batchEndDate)
    if (end < start) { showToast('结束日期不能小于开始日期'); return }
    
    // Check 2 months max span
    const startMs = start.getTime()
    const endMs = end.getTime()
    if (endMs - startMs > 60 * 24 * 60 * 60 * 1000) {
      showToast('批量排餐跨度不能超过2个月')
      return
    }

    let current = new Date(start)
    let added = 0
    while (current <= end) {
      const dStr = current.toISOString().split('T')[0]
      const weekend = current.getDay() === 0 || current.getDay() === 6
      if (!(weekend && batchSkipWeekend)) {
        const deadline = calculateAbsoluteDeadline(dStr, batchDeadlineMode, batchDeadlineDays, batchDeadlineTime)
        
        batchMealIds.forEach((mId, idx) => {
          const deadline = calculateAbsoluteDeadline(dStr, batchDeadlineMode, batchDeadlineDays, batchDeadlineTime)
          
          // Risk prompt (only once per batch if needed, or just let it happen)
          if (isPastDeadline(deadline)) {
             hasPastDeadline = true
          }

          const newItem: ScheduleItem = {
            id: `si-${dStr}-${activeSession}-${idx}-${Date.now()}-${added}`,
            date: dStr,
            session: activeSession,
            mealId: mId,
            deadline,
            capacity: batchCapacity,
            remaining: batchCapacity,
            status: 'published',
          }
          addScheduleItem(newItem)
        })
        added++
      }
      current.setDate(current.getDate() + 1)
    }

    setShowBatchModal(false)
    if (hasPastDeadline) {
      showToast(`批量排餐成功，部分日期已过截单时间，请关注`, 'warning')
    } else {
      showToast(`批量排餐成功，共排入 ${added} 天`)
    }
  }

  let hasPastDeadline = false

  const toggleBatchMeal = (id: string) => {
    setBatchMealIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  const DeadlineRuleSelector = ({ 
    mode, setMode, days, setDays, time, setTime 
  }: { 
    mode: 'before' | 'same', setMode: (m: 'before' | 'same') => void, 
    days: number, setDays: (d: number) => void,
    time: string, setTime: (t: string) => void 
  }) => (
    <div className="space-y-3 bg-white border border-gray-100 rounded-xl p-3">
      <div 
        onClick={() => setMode('before')}
        className={`flex items-center justify-between p-2 rounded-lg border transition-colors ${mode === 'before' ? 'border-orange-400 bg-orange-50' : 'border-gray-100'}`}
      >
        <div className="flex items-center gap-2">
          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${mode === 'before' ? 'border-orange-500' : 'border-gray-300'}`}>
            {mode === 'before' && <div className="w-2 h-2 rounded-full bg-orange-500" />}
          </div>
          <span className="text-gray-700" style={{ fontSize: 13 }}>用餐前</span>
          <input 
            type="number" 
            value={days} 
            onChange={e => setDays(Number(e.target.value))}
            className="w-10 border-b border-gray-300 text-center text-orange-600 font-bold outline-none bg-transparent"
            style={{ fontSize: 13 }}
            onClick={e => e.stopPropagation()}
          />
          <span className="text-gray-700" style={{ fontSize: 13 }}>日</span>
        </div>
        <input 
          type="time" 
          value={mode === 'before' ? time : '20:00'} 
          onChange={e => setTime(e.target.value)}
          className="text-orange-600 font-bold bg-transparent outline-none"
          style={{ fontSize: 13 }}
          onClick={e => e.stopPropagation()}
        />
      </div>

      <div 
        onClick={() => setMode('same')}
        className={`flex items-center justify-between p-2 rounded-lg border transition-colors ${mode === 'same' ? 'border-orange-400 bg-orange-50' : 'border-gray-100'}`}
      >
        <div className="flex items-center gap-2">
          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${mode === 'same' ? 'border-orange-500' : 'border-gray-300'}`}>
            {mode === 'same' && <div className="w-2 h-2 rounded-full bg-orange-500" />}
          </div>
          <span className="text-gray-700" style={{ fontSize: 13 }}>用餐当日</span>
        </div>
        <input 
          type="time" 
          value={mode === 'same' ? time : '10:00'} 
          onChange={e => setTime(e.target.value)}
          className="text-orange-600 font-bold bg-transparent outline-none"
          style={{ fontSize: 13 }}
          onClick={e => e.stopPropagation()}
        />
      </div>
    </div>
  )

  const sessionMeals = meals.filter(m => m.sessions.includes(activeSession))
  const selectedDaySchedules = selectedDate ? getSchedulesForDay(selectedDate) : []

  return (
    <div className="flex flex-col">
      {/* Month selector */}
      <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
        <button onClick={prevMonth} className="p-2 rounded-xl active:bg-gray-100">
          <ChevronLeft size={18} className="text-gray-500" />
        </button>
        <span className="text-gray-900" style={{ fontSize: 16, fontWeight: 600 }}>
          {year}年 {month}月
        </span>
        <button onClick={nextMonth} className="p-2 rounded-xl active:bg-gray-100">
          <ChevronRight size={18} className="text-gray-500" />
        </button>
      </div>

      {/* Session tabs */}
      <div className="bg-white border-b border-gray-100 px-4 flex gap-0">
        {SESSIONS.map(s => (
          <button
            key={s}
            onClick={() => setActiveSession(s)}
            className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
              activeSession === s
                ? 'border-orange-500 text-orange-500'
                : 'border-transparent text-gray-400'
            }`}
            style={{ fontSize: 14 }}
          >
            {SESSION_LABELS[s]}
          </button>
        ))}
      </div>

      {/* Stats strip */}
      <div className="bg-orange-50 px-4 py-2 flex items-center justify-between">
        <span style={{ fontSize: 12 }} className="text-orange-700">
          所在月已排 <b>{filteredItems.length}</b> 条
        </span>
        <button
          onClick={() => {
            setBatchStartDate(TODAY)
            setBatchEndDate('')
            setBatchMealIds([])
            const defaults = getDeadlineDefaults(activeSession)
            setBatchDeadlineMode(defaults.mode)
            setBatchDeadlineDays(defaults.days)
            setBatchDeadlineTime(defaults.time)
            setBatchCapacity(50)
            setShowBatchModal(true)
          }}
          className="flex items-center gap-1 text-orange-500"
          style={{ fontSize: 12 }}
        >
          <Settings size={12} />批量排餐
        </button>
      </div>

      {/* Calendar */}
      <div className="p-3">
        {/* Day headers */}
        <div className="grid grid-cols-7 mb-1">
          {DAY_LABELS.map(d => (
            <div key={d} className="text-center py-1" style={{ fontSize: 11, color: '#9CA3AF' }}>
              {d}
            </div>
          ))}
        </div>
        {/* Day cells */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((date, i) => {
            if (!date) return <div key={i} />
            const daySchedules = getSchedulesForDay(date)
            const si = daySchedules[0]
            const isToday = date === TODAY
            const isPast = date < TODAY
            const weekend = isWeekend(date)
            const meal = si ? meals.find(m => m.id === si.mealId) : null
            const multiCount = daySchedules.length

            return (
              <button
                key={date}
                onClick={() => openDrawer(date)}
                className={`relative rounded-xl p-1 min-h-[58px] flex flex-col items-center transition-colors border ${
                  isToday
                    ? 'border-orange-400 bg-orange-50'
                    : si?.status === 'published'
                    ? 'border-green-200 bg-green-50'
                    : si?.status === 'draft'
                    ? 'border-amber-200 bg-amber-50'
                    : weekend
                    ? 'border-purple-100 bg-purple-50 active:bg-purple-100'
                    : 'border-gray-100 bg-white active:bg-gray-50'
                }`}
              >
                <span
                  className={`${isToday ? 'text-orange-500' : isPast ? 'text-gray-400' : weekend ? 'text-purple-400' : 'text-gray-700'}`}
                  style={{ fontSize: 12, fontWeight: isToday ? 700 : 400 }}
                >
                  {new Date(date).getDate()}
                </span>
                {meal && (
                  <span className="text-gray-600 text-center leading-tight mt-0.5" style={{ fontSize: 9 }}>
                    {meal.name.replace('套餐', '')}
                  </span>
                )}
                {multiCount > 1 && (
                  <span className="text-orange-500" style={{ fontSize: 8 }}>+{multiCount - 1}</span>
                )}
                {si && (
                  <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-green-400" />
                )}
                {!si && (
                  <Plus size={10} className={`mt-1 ${weekend ? 'text-purple-300' : 'text-gray-300'}`} />
                )}
              </button>
            )
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 mt-3 px-1">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            <span style={{ fontSize: 11 }} className="text-gray-500">已排餐</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-purple-300" />
            <span style={{ fontSize: 11 }} className="text-gray-500">周末</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-orange-400" />
            <span style={{ fontSize: 11 }} className="text-gray-500">今天</span>
          </div>
        </div>
      </div>

      {/* Edit Drawer */}
      {showDrawer && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => setShowDrawer(false)} />
          <div className="relative bg-white w-full max-w-[430px] rounded-t-2xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-900" style={{ fontSize: 15, fontWeight: 600 }}>
                  {selectedDate && new Date(selectedDate).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' })} {SESSION_LABELS[activeSession]}
                </p>
                <p className="text-gray-500" style={{ fontSize: 12 }}>
                  {isWeekend(selectedDate || '') ? '📅 周末排餐' : '工作日'}
                  {selectedDaySchedules.length > 0 && ` · ${selectedDaySchedules.length} 个套餐`}
                </p>
              </div>
              <button onClick={() => setShowDrawer(false)} className="p-2 rounded-xl bg-gray-100">
                <X size={16} className="text-gray-500" />
              </button>
            </div>

            {/* Existing schedule items */}
            {selectedDaySchedules.length > 0 && (
              <div>
                <p className="text-gray-500 mb-2" style={{ fontSize: 13 }}>当日已排餐品</p>
                <div className="space-y-2">
                  {selectedDaySchedules.map((si, idx) => {
                    const meal = meals.find(m => m.id === si.mealId)
                    return (
                      <div key={si.id} className={`rounded-xl border p-3 ${
                        si.status === 'published' ? 'border-green-200 bg-green-50' : 'border-amber-200 bg-amber-50'
                      }`}>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
                            {meal?.coverImage
                              ? <img src={meal.coverImage} className="w-full h-full object-cover" alt={meal.name} />
                              : <span className="text-base">{meal?.emoji}</span>
                            }
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="text-gray-800" style={{ fontSize: 13, fontWeight: 500 }}>{meal?.name}</p>
                              {/* Type badge */}
                              <span
                                className={`rounded-full px-1.5 py-0.5 flex-shrink-0 ${
                                  meal?.mealType === 'single'
                                    ? 'bg-blue-50 text-blue-500'
                                    : 'bg-orange-50 text-orange-500'
                                }`}
                                style={{ fontSize: 9 }}
                              >
                                {meal?.mealType === 'single' ? '单品' : '套餐'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-orange-500" style={{ fontSize: 12 }}>¥{meal?.price}</span>
                              {idx === 0 && <span className="text-purple-500 bg-purple-50 rounded-full px-1.5 py-0.5" style={{ fontSize: 10 }}>主</span>}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-gray-500" style={{ fontSize: 11 }}>
                          <span>截单 {si.deadline}</span>
                          <span>库存 {si.remaining}/{si.capacity}</span>
                          {meal?.tags.map(t => (
                            <span key={t} className="text-blue-500">{TAG_LABELS[t]}</span>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Add new meal option */}
            {!addingNew ? (
              <button
                onClick={() => {
                  setAddingNew(true)
                  const sm = meals.filter(m => m.sessions.includes(activeSession))
                  setDrawerMealId(sm[0]?.id || '')
                }}
                className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-orange-300 text-orange-500 rounded-xl py-3"
                style={{ fontSize: 13 }}
              >
                <Plus size={14} />
                {selectedDaySchedules.length === 0 ? '新增排餐' : '再加一个餐品'}
              </button>
            ) : (
              <div className="border border-orange-200 rounded-xl p-4 bg-orange-50 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-orange-700" style={{ fontSize: 13, fontWeight: 500 }}>
                    {selectedDaySchedules.length === 0 ? '新增餐品' : `新增第 ${selectedDaySchedules.length + 1} 个餐品`}
                  </p>
                  <button onClick={() => setAddingNew(false)} className="p-1 rounded-lg bg-orange-100">
                    <X size={12} className="text-orange-500" />
                  </button>
                </div>

                {/* Meal picker with type filter */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-gray-500" style={{ fontSize: 12 }}>选择餐品</p>
                    {/* Type filter tabs */}
                    <div className="flex border border-gray-200 rounded-lg overflow-hidden">
                      {([['all', '全部'], ['single', '单品'], ['combo', '套餐']] as const).map(([key, label]) => (
                        <button
                          key={key}
                          onClick={() => setMealTypeFilter(key)}
                          className={`px-2 py-1 transition-colors ${
                            mealTypeFilter === key
                              ? key === 'single' ? 'bg-blue-500 text-white' : key === 'combo' ? 'bg-orange-500 text-white' : 'bg-gray-700 text-white'
                              : 'bg-white text-gray-500'
                          }`}
                          style={{ fontSize: 10 }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {sessionMeals
                      .filter(m => mealTypeFilter === 'all' || m.mealType === mealTypeFilter)
                      .map(m => (
                      <button
                        key={m.id}
                        onClick={() => setDrawerMealId(m.id)}
                        className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl border transition-colors ${
                          drawerMealId === m.id
                            ? 'border-orange-400 bg-white'
                            : 'border-gray-200 bg-white'
                        }`}
                      >
                        <div className="w-7 h-7 rounded-lg bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                          {m.coverImage
                            ? <img src={m.coverImage} className="w-full h-full object-cover" alt={m.name} />
                            : <span className="text-sm">{m.emoji}</span>
                          }
                        </div>
                        <div className="flex-1 text-left">
                          <div className="flex items-center gap-1">
                            <span
                              className={`rounded-full px-1 py-0.5 flex-shrink-0 ${
                                m.mealType === 'single' ? 'bg-blue-50 text-blue-500' : 'bg-orange-50 text-orange-400'
                              }`}
                              style={{ fontSize: 9 }}
                            >
                              {m.mealType === 'single' ? '单' : '套'}
                            </span>
                            <p className="text-gray-800" style={{ fontSize: 12, fontWeight: 500 }}>{m.name}</p>
                          </div>
                          <span className="text-orange-500" style={{ fontSize: 11 }}>¥{m.price}</span>
                        </div>
                        {drawerMealId === m.id && <Check size={12} className="text-orange-500 flex-shrink-0" />}
                      </button>
                    ))}
                  </div>

                  {!showQuickCreate ? (
                    <button
                      onClick={() => setShowQuickCreate(true)}
                      className="mt-2 w-full flex items-center justify-center gap-1 border border-dashed border-orange-300 text-orange-500 rounded-xl py-1.5"
                      style={{ fontSize: 12 }}
                    >
                      <Zap size={12} />临时快速创建
                    </button>
                  ) : (
                    <div className="mt-2 space-y-1.5">
                      <input
                        value={quickName}
                        onChange={e => setQuickName(e.target.value)}
                        placeholder="套餐名称"
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 bg-white outline-none"
                        style={{ fontSize: 12 }}
                      />
                      <input
                        type="number"
                        value={quickPrice}
                        onChange={e => setQuickPrice(e.target.value)}
                        placeholder="价格（元）"
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 bg-white outline-none"
                        style={{ fontSize: 12 }}
                      />
                      <div className="flex gap-2">
                        <button onClick={handleQuickCreate} className="flex-1 bg-orange-500 text-white rounded-lg py-1.5" style={{ fontSize: 11 }}>确认</button>
                        <button onClick={() => setShowQuickCreate(false)} className="flex-1 bg-gray-100 text-gray-500 rounded-lg py-1.5" style={{ fontSize: 11 }}>取消</button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Deadline Rule */}
                <div>
                  <p className="text-gray-500 mb-2 flex items-center gap-1" style={{ fontSize: 12 }}>
                    <Clock size={11} />截单规则
                  </p>
                  <DeadlineRuleSelector 
                    mode={drawerDeadlineMode} setMode={setDrawerDeadlineMode}
                    days={drawerDeadlineDays} setDays={setDrawerDeadlineDays}
                    time={drawerDeadlineTime} setTime={setDrawerDeadlineTime}
                  />
                </div>

                {/* Capacity */}
                <div>
                  <p className="text-gray-500 mb-1.5 flex items-center gap-1" style={{ fontSize: 12 }}>
                    <Users size={11} />库存配额
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setDrawerCapacity(c => Math.max(10, c - 5))}
                      className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-gray-600 border border-gray-200"
                      style={{ fontSize: 16 }}
                    >－</button>
                    <div className="flex-1 text-center">
                      <span className="text-gray-900" style={{ fontSize: 18, fontWeight: 600 }}>{drawerCapacity}</span>
                      <span className="text-gray-500 ml-1" style={{ fontSize: 12 }}>份</span>
                    </div>
                    <button
                      onClick={() => setDrawerCapacity(c => c + 5)}
                      className="w-8 h-8 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 border border-orange-200"
                      style={{ fontSize: 16 }}
                    >＋</button>
                  </div>
                </div>

                <button
                  onClick={handleSaveNew}
                  disabled={!drawerMealId}
                  className="w-full py-2.5 rounded-xl bg-orange-500 text-white disabled:opacity-40"
                  style={{ fontSize: 14, fontWeight: 500 }}
                >
                  保存
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Batch Schedule Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => setShowBatchModal(false)} />
          <div className="relative bg-white w-full max-w-[430px] rounded-t-2xl p-5 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-900" style={{ fontSize: 16, fontWeight: 600 }}>批量排餐 (最大跨度2个月)</p>
              <button onClick={() => setShowBatchModal(false)} className="p-2 rounded-xl bg-gray-100">
                <X size={16} className="text-gray-500" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-gray-500 mb-1" style={{ fontSize: 12 }}>开始日期</p>
                <input
                  type="date"
                  value={batchStartDate}
                  onChange={e => setBatchStartDate(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 bg-white"
                />
              </div>
              <div>
                <p className="text-gray-500 mb-1" style={{ fontSize: 12 }}>结束日期</p>
                <input
                  type="date"
                  value={batchEndDate}
                  onChange={e => setBatchEndDate(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 bg-white"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="skipWeekend"
                  checked={batchSkipWeekend}
                  onChange={e => setBatchSkipWeekend(e.target.checked)}
                  className="w-4 h-4 text-orange-500 rounded border-gray-300 focus:ring-orange-500"
                />
                <label htmlFor="skipWeekend" className="text-gray-700" style={{ fontSize: 13 }}>跳过周六和周日</label>
              </div>
              <div>
                <p className="text-gray-500 mb-2" style={{ fontSize: 12 }}>截单规则</p>
                <DeadlineRuleSelector 
                  mode={batchDeadlineMode} setMode={setBatchDeadlineMode}
                  days={batchDeadlineDays} setDays={setBatchDeadlineDays}
                  time={batchDeadlineTime} setTime={setBatchDeadlineTime}
                />
              </div>

              <div>
                <p className="text-gray-500 mb-1.5 flex items-center gap-1" style={{ fontSize: 12 }}>
                  <Users size={11} />库存配额
                </p>
                <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <button
                    onClick={() => setBatchCapacity(c => Math.max(10, c - 5))}
                    className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-gray-600 border border-gray-200 shadow-sm"
                  >－</button>
                  <div className="flex-1 text-center">
                    <span className="text-gray-900" style={{ fontSize: 18, fontWeight: 700 }}>{batchCapacity}</span>
                    <span className="text-gray-500 ml-1" style={{ fontSize: 12 }}>份/日</span>
                  </div>
                  <button
                    onClick={() => setBatchCapacity(c => c + 5)}
                    className="w-8 h-8 rounded-xl bg-orange-500 flex items-center justify-center text-white shadow-sm"
                  >＋</button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-gray-500" style={{ fontSize: 12 }}>选择餐品 (可多选)</p>
                  {/* Type filter tabs */}
                  <div className="flex border border-gray-200 rounded-lg overflow-hidden">
                    {([['all', '全部'], ['single', '单品'], ['combo', '套餐']] as const).map(([key, label]) => (
                      <button
                        key={key}
                        onClick={() => setBatchMealTypeFilter(key)}
                        className={`px-2 py-1 transition-colors ${
                          batchMealTypeFilter === key
                            ? key === 'single' ? 'bg-blue-500 text-white' : key === 'combo' ? 'bg-orange-500 text-white' : 'bg-gray-700 text-white'
                            : 'bg-white text-gray-500'
                        }`}
                        style={{ fontSize: 10 }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1">
                  {sessionMeals
                    .filter(m => batchMealTypeFilter === 'all' || m.mealType === batchMealTypeFilter)
                    .map(m => {
                    const isSelected = batchMealIds.includes(m.id)
                    return (
                      <button
                        key={m.id}
                        onClick={() => toggleBatchMeal(m.id)}
                        className={`flex items-center gap-2 p-2 rounded-xl border transition-all text-left ${
                          isSelected ? 'border-orange-500 bg-orange-50 shadow-sm' : 'border-gray-100 bg-white'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${isSelected ? 'bg-orange-500 border-orange-500' : 'bg-white border-gray-300'}`}>
                          {isSelected && <Check size={10} className="text-white" />}
                        </div>
                        <span className="text-gray-700 truncate min-w-0" style={{ fontSize: 12 }}>{m.name}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
            <button
              onClick={handleBatchSchedule}
              className="w-full py-2.5 rounded-xl bg-orange-500 text-white mt-4"
              style={{ fontSize: 14 }}
            >
              保存批量排餐
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
      {publishToast && (
        <div className={`fixed bottom-20 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-full z-50 shadow-lg flex items-center gap-2 whitespace-nowrap ${
          toastType === 'warning' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-gray-900 text-white'
        }`} style={{ fontSize: 13 }}>
          {toastType === 'success' ? <Check size={14} /> : <AlertCircle size={14} />}
          {publishToast}
        </div>
      )}
    </div>
  )
}