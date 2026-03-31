import { useState } from 'react'
import { useAppContext } from '../../context/AppContext'
import { ChevronLeft, ChevronRight, X, AlertCircle, Check, ShoppingCart, CalendarDays, CreditCard, ShoppingBag, Clock } from 'lucide-react'
import {
  TODAY, getDaysInMonth, formatDate, isWeekend,
  isPastDeadline, TAG_LABELS, TAG_COLORS, CURRENT_STUDENT_ID
} from '../../data/mockData'
import type { Session } from '../../data/mockData'

const ACTIVE_SESSION: Session = 'lunch'

export function CalendarHome() {
  const { meals, schedule, orders, addOrders, cancelOrder, getMealById, getOrdersForStudent } = useAppContext()

  const [monthOffset, setMonthOffset] = useState(0)
  const [isBatchMode, setIsBatchMode] = useState(false)
  const [selectedDates, setSelectedDates] = useState<string[]>([])
  const [batchMeals, setBatchMeals] = useState<Record<string, string[]>>({})

  const [showOrderModal, setShowOrderModal] = useState(false)
  const [orderTargetDates, setOrderTargetDates] = useState<string[]>([])
  
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [cancelDate, setCancelDate] = useState<string | null>(null)

  const [toast, setToast] = useState('')

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2200)
  }

  const getMonthData = () => {
    const base = new Date('2026-03-01')
    base.setMonth(base.getMonth() + monthOffset)
    return { year: base.getFullYear(), month: base.getMonth() + 1 }
  }
  const { year: mYear, month: mMonth } = getMonthData()
  const monthDays = getDaysInMonth(mYear, mMonth)

  const getSchedulesForDate = (date: string, session: Session = ACTIVE_SESSION) =>
    schedule.filter(s => s.date === date && s.session === session && s.status === 'published')

  const getDayStatus = (date: string): 'ordered' | 'missed' | 'available' | 'none' => {
    const sis = getSchedulesForDate(date)
    if (sis.length === 0) return 'none'
    const si = sis[0]
    const dayOrders = getOrdersForStudent(CURRENT_STUDENT_ID, date, ACTIVE_SESSION)
    if (dayOrders.length > 0) return 'ordered'
    const past = isPastDeadline(si.deadline)
    if (date < TODAY || past) return 'missed'
    return 'available'
  }

  const todayStatus = getDayStatus(TODAY)
  const todayOrders = getOrdersForStudent(CURRENT_STUDENT_ID, TODAY, ACTIVE_SESSION)

  // Determine top card content based on todayStatus
  const handleTodayOrder = () => {
    setOrderTargetDates([TODAY])
    const sis = getSchedulesForDate(TODAY)
    // Create new batch array
    setBatchMeals({ [TODAY]: [] })
    setShowOrderModal(true)
  }

  const handleDayClick = (date: string) => {
    if (isBatchMode) {
      const status = getDayStatus(date)
      if (status === 'none' || status === 'ordered' || status === 'missed') return
      if (selectedDates.includes(date)) {
        setSelectedDates(prev => prev.filter(d => d !== date))
        setBatchMeals(prev => { const n = { ...prev }; delete n[date]; return n })
      } else {
        setSelectedDates(prev => [...prev, date])
        const sis = getSchedulesForDate(date)
        setBatchMeals(prev => ({ ...prev, [date]: [] })) // Clear default choices to force them to pick if needed, or select first? Let's keep empty array
      }
    } else {
      const status = getDayStatus(date)
      if (status === 'none') return
      if (status === 'available') {
        setOrderTargetDates([date])
        const sis = getSchedulesForDate(date)
        setBatchMeals({ [date]: [] })
        setShowOrderModal(true)
      } else if (status === 'ordered') {
        setCancelDate(date)
        setShowCancelModal(true)
      }
    }
  }

  const handleBatchSubmit = () => {
    if (selectedDates.length === 0) return
    setOrderTargetDates([...selectedDates].sort())
    setShowOrderModal(true)
  }

  const handleRemoveDateFromOrder = (date: string) => {
    setOrderTargetDates(prev => prev.filter(d => d !== date))
    setBatchMeals(prev => { const n = { ...prev }; delete n[date]; return n })
  }

  const handleToggleMealForDate = (date: string, mealId: string) => {
    setBatchMeals(prev => {
      const current = prev[date] || []
      const newList = current.includes(mealId)
        ? current.filter(id => id !== mealId)
        : [...current, mealId]
      return { ...prev, [date]: newList }
    })
  }

  const handleSubmitOrders = () => {
    const now = new Date().toISOString()
    let hasEmpty = false
    const newOrders = orderTargetDates.flatMap((date) => {
      const mealIds = batchMeals[date] || []
      if (mealIds.length === 0) hasEmpty = true
      return mealIds.map((mealId, i) => {
        const meal = getMealById(mealId)!
        const sis = getSchedulesForDate(date)
        const si = sis.find(s => s.mealId === mealId) || sis[0]
        return {
          id: `o${Date.now()}_${date}_${i}`,
          studentId: CURRENT_STUDENT_ID,
          scheduleItemId: si.id,
          date,
          session: ACTIVE_SESSION,
          mealId: meal.id,
          mealName: meal.name,
          amount: meal.price,
          status: 'active' as const,
          isProxy: false,
          createdAt: now,
        }
      })
    })
    if (hasEmpty) {
       showToast('请为每一天选择至少一个餐品')
       return
    }
    addOrders(newOrders)
    setShowOrderModal(false)
    setSelectedDates([])
    setIsBatchMode(false)
    setBatchMeals({})
    showToast(`已成功提交 ${newOrders.length} 笔订餐`)
  }

  const submitCancel = () => {
    if (!cancelDate) return
    const dayOrders = getOrdersForStudent(CURRENT_STUDENT_ID, cancelDate, ACTIVE_SESSION)
    dayOrders.forEach(o => cancelOrder(o.id))
    setShowCancelModal(false)
    setCancelDate(null)
    showToast('退订成功')
  }

  const totalOrderAmount = orderTargetDates.reduce((sum, d) => {
    const mealIds = batchMeals[d] || []
    return sum + mealIds.reduce((s, id) => {
      const meal = getMealById(id)
      return s + (meal?.price || 0)
    }, 0)
  }, 0)

  const totalOrderCount = orderTargetDates.reduce((sum, d) => sum + (batchMeals[d]?.length || 0), 0)

  const batchTotal = selectedDates.reduce((sum, d) => {
    const mealIds = batchMeals[d] || []
    return sum + mealIds.reduce((s, id) => {
      const m = getMealById(id)
      return s + (m?.price || 0)
    }, 0)
  }, 0)

  const statusCellClass = {
    ordered: 'bg-green-50 border-green-300',
    available: 'bg-orange-50 border-orange-400',
    missed: 'bg-gray-100 border-gray-200',
    none: 'bg-white border-gray-100',
  }
  const statusLabel = {
    ordered: { text: '已订', cls: 'text-green-600' },
    available: { text: '可订', cls: 'text-orange-500' },
    missed: { text: '已过', cls: 'text-gray-400' },
    none: { text: '', cls: '' },
  }

  const renderTodayCard = () => {
    if (todayStatus === 'ordered') {
      const mainOrder = todayOrders[0] // just show the first as representation
      const meal = mainOrder ? getMealById(mainOrder.mealId) : null
      return (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex gap-4 mt-3">
          <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
            {meal?.coverImage
              ? <img src={meal.coverImage} className="w-full h-full object-cover" alt={meal.name} />
              : <span className="text-4xl">{meal?.emoji}</span>
            }
          </div>
          <div className="flex-1 flex flex-col justify-center">
            <p className="text-green-700 font-bold mb-1" style={{ fontSize: 16 }}>今日已订餐</p>
            <p className="text-gray-700 font-medium" style={{ fontSize: 14 }}>{meal?.name}</p>
            {todayOrders.length > 1 && (
              <p className="text-gray-500 mt-1" style={{ fontSize: 12 }}>等共 {todayOrders.length} 件餐品</p>
            )}
          </div>
        </div>
      )
    }

    if (todayStatus === 'available') {
      return (
        <div className="bg-orange-50 rounded-2xl p-6 text-center mt-3 border border-orange-100">
          <p className="text-orange-600 mb-3" style={{ fontSize: 15, fontWeight: 500 }}>今日暂未订餐</p>
          <button
            onClick={handleTodayOrder}
            className="w-full bg-orange-500 text-white rounded-xl py-3 flex items-center justify-center gap-2 shadow-sm"
            style={{ fontSize: 15, fontWeight: 600 }}
          >
            去选餐
          </button>
        </div>
      )
    }

    return (
      <div className="bg-gray-50 rounded-2xl p-6 text-center mt-3 border border-gray-100 flex flex-col items-center justify-center gap-1">
        <AlertCircle size={20} className="text-gray-300 mb-1" />
        <p className="text-gray-400" style={{ fontSize: 13 }}>今日已截单或无供餐</p>
        <p className="text-gray-300" style={{ fontSize: 11 }}>请在截止日期前完成下单</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col pb-24 min-h-screen bg-gray-50">
      {/* Top Today Card */}
      <div className="bg-white px-4 py-5 shadow-sm mb-2">
        <div className="flex items-center justify-between">
          <span className="text-gray-900" style={{ fontSize: 18, fontWeight: 700 }}>今日午餐</span>
          <span className="text-gray-500" style={{ fontSize: 13 }}>{formatDate(TODAY)}</span>
        </div>
        {renderTodayCard()}
      </div>

      {/* Month View Title & Legend */}
      <div className="bg-white px-4 pt-5 pb-5 mt-2 flex-1">
        <div className="flex items-center justify-between mb-4">
          <p className="text-gray-900" style={{ fontSize: 16, fontWeight: 600 }}>当月订餐概览</p>
          {isBatchMode ? (
            <button
              onClick={() => { setIsBatchMode(false); setSelectedDates([]); setBatchMeals({}) }}
              className="text-gray-500 border border-gray-200 bg-gray-50 rounded-full px-3 py-1 active:bg-gray-100"
              style={{ fontSize: 12 }}
            >退出批量</button>
          ) : (
            <div className="flex items-center gap-1.5 flex-wrap justify-end pl-2">
              <span className="w-2 h-2 rounded bg-green-300/60 border border-green-300" />
              <span className="text-gray-500 mr-1" style={{ fontSize: 10 }}>已订</span>
              <span className="w-2 h-2 rounded bg-orange-50 border border-orange-300" />
              <span className="text-gray-500 mr-1" style={{ fontSize: 10 }}>可订</span>
              <span className="w-2 h-2 rounded bg-gray-50 text-[8px] flex items-center justify-center text-gray-400">×</span>
              <span className="text-gray-500 mr-1" style={{ fontSize: 10 }}>已过</span>
              <span className="w-2 h-2 rounded bg-gray-50 border border-transparent" />
              <span className="text-gray-500" style={{ fontSize: 10 }}>暂无可订</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mb-3 bg-gray-50 rounded-xl p-1">
          <button onClick={() => setMonthOffset(o => o - 1)} className="p-2 active:bg-gray-200 rounded-lg">
            <ChevronLeft size={16} className="text-gray-500" />
          </button>
          <span className="text-gray-700" style={{ fontSize: 14, fontWeight: 600 }}>{mYear}年{mMonth}月</span>
          <button onClick={() => setMonthOffset(o => o + 1)} className="p-2 active:bg-gray-200 rounded-lg">
            <ChevronRight size={16} className="text-gray-500" />
          </button>
        </div>

        <div className="grid grid-cols-7 mb-2">
          {['一','二','三','四','五','六','日'].map(d => (
            <div key={d} className="text-center text-gray-400" style={{ fontSize: 12 }}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {monthDays.map((date, i) => {
            if (!date) return <div key={`empty-${i}`} />
            const status = getDayStatus(date)
            const isToday = date === TODAY
            const weekend = isWeekend(date)
            const isSelected = selectedDates.includes(date)

            return (
              <button
                key={date}
                onClick={() => handleDayClick(date)}
                className={`flex flex-col items-center justify-center rounded-xl p-1.5 min-h-[54px] border transition-all relative ${
                  isSelected
                    ? 'border-orange-400 bg-orange-100 shadow-sm'
                    : status === 'ordered'
                    ? 'border-transparent bg-green-50'
                    : status === 'available'
                    ? 'border-orange-300 bg-orange-50 shadow-[0_1px_2px_rgba(0,0,0,0.02)]'
                    : 'border-transparent bg-gray-50'
                } ${isToday ? 'ring-2 ring-orange-500 ring-offset-1 z-10' : ''}`}
              >
                <span
                  className={isToday ? 'text-orange-600' : weekend ? 'text-purple-400' : 'text-gray-700'}
                  style={{ fontSize: 13, fontWeight: isToday ? 700 : 500 }}
                >
                  {new Date(date).getDate()}
                </span>
                {!isSelected && status !== 'none' && (
                  <span
                    className={statusLabel[status].cls}
                    style={{ fontSize: 9, marginTop: 2, fontWeight: 500 }}
                  >
                    {status === 'missed' ? '×' : statusLabel[status].text}
                  </span>
                )}
                {isSelected && <span className="text-orange-500 mt-1" style={{ fontSize: 10 }}>●</span>}
              </button>
            )
          })}
        </div>
        
        {/* Batch button for month view */}
        {!isBatchMode ? (
          <button
            onClick={() => { setIsBatchMode(true); setSelectedDates([]) }}
            className="mt-6 w-full py-3.5 border border-orange-200 text-orange-500 bg-orange-50/50 rounded-2xl flex items-center justify-center gap-2 active:bg-orange-100"
            style={{ fontSize: 15, fontWeight: 600 }}
          >
            批量选餐
          </button>
        ) : (
          <div className="mt-5 space-y-3 bg-white border border-orange-100 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-orange-600" style={{ fontSize: 14 }}>
                已选 <b>{selectedDates.length}</b> 天
                {batchTotal > 0 && <span className="text-gray-500 ml-1" style={{ fontSize: 12 }}>（已勾选餐品）</span>}
              </p>
              {batchTotal > 0 && (
                <p className="text-orange-500" style={{ fontSize: 15, fontWeight: 700 }}>合计 ¥{batchTotal}</p>
              )}
            </div>
            <button
              onClick={handleBatchSubmit}
              disabled={selectedDates.length === 0}
              className="w-full py-3 bg-orange-500 text-white rounded-xl disabled:opacity-40 active:bg-orange-600"
              style={{ fontSize: 15, fontWeight: 600 }}
            >
              去选餐结算
            </button>
          </div>
        )}

        {/* Month Order Statistics & List */}
        <div className="mt-8 pt-6 border-t border-gray-100 px-1">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={18} className="text-orange-500" />
            <p className="text-gray-900" style={{ fontSize: 16, fontWeight: 600 }}>{mMonth}月统计数据</p>
          </div>
          {(() => {
            const monthPrefix = `${mYear}-${String(mMonth).padStart(2, '0')}`
            const monthOrders = orders.filter(o => o.studentId === CURRENT_STUDENT_ID && o.session === ACTIVE_SESSION && o.date.startsWith(monthPrefix) && o.status === 'active')
            const orderedCount = monthOrders.length
            const orderedAmount = monthOrders.reduce((sum, o) => sum + o.amount, 0)
            const availableDays = monthDays.filter(date => date && getDayStatus(date) === 'available').length

            return (
              <div className="flex items-center gap-3 overflow-x-auto pb-4 scrollbar-hide -mx-5 px-5">
                <div className="bg-white border text-left border-gray-100 rounded-2xl p-4 shrink-0 shadow-[0_2px_8px_rgba(0,0,0,0.04)] w-[120px]">
                  <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center mb-3">
                    <ShoppingBag size={14} className="text-green-600" />
                  </div>
                  <p className="text-gray-400 mb-1" style={{ fontSize: 12 }}>本月已订</p>
                  <p className="text-gray-900 font-bold" style={{ fontSize: 20 }}>{orderedCount}<span className="text-gray-500 font-normal ml-0.5" style={{ fontSize: 12 }}>份</span></p>
                </div>
                <div className="bg-white border text-left border-gray-100 rounded-2xl p-4 shrink-0 shadow-[0_2px_8px_rgba(0,0,0,0.04)] w-[120px]">
                  <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center mb-3">
                    <CreditCard size={14} className="text-orange-600" />
                  </div>
                  <p className="text-gray-400 mb-1" style={{ fontSize: 12 }}>本月订餐金额</p>
                  <p className="text-gray-900 font-bold" style={{ fontSize: 20 }}>¥{orderedAmount}</p>
                </div>
                <div className="bg-white border text-left border-gray-100 rounded-2xl p-4 shrink-0 shadow-[0_2px_8px_rgba(0,0,0,0.04)] w-[120px]">
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                    <CalendarDays size={14} className="text-blue-600" />
                  </div>
                  <p className="text-gray-400 mb-1" style={{ fontSize: 12 }}>待选天数</p>
                  <p className="text-gray-900 font-bold" style={{ fontSize: 20 }}>{availableDays}<span className="text-gray-500 font-normal ml-0.5" style={{ fontSize: 12 }}>天</span></p>
                </div>
              </div>
            )
          })()}

          <div className="flex items-center justify-between mt-4 mb-4 pt-4">
             <p className="text-gray-900" style={{ fontSize: 16, fontWeight: 600 }}>详细订单记录</p>
             <span className="text-orange-600 font-medium" style={{ fontSize: 13 }}>
                共 {orders.filter(o => o.studentId === CURRENT_STUDENT_ID && o.session === ACTIVE_SESSION && o.date.startsWith(`${mYear}-${String(mMonth).padStart(2, '0')}`) && o.status === 'active').length} 条记录
             </span>
          </div>
          <div className="space-y-3">
             {(() => {
                const monthPrefix = `${mYear}-${String(mMonth).padStart(2, '0')}`
                const monthOrders = orders.filter(o => o.studentId === CURRENT_STUDENT_ID && o.session === ACTIVE_SESSION && o.date.startsWith(monthPrefix)).sort((a,b) => b.date.localeCompare(a.date))
                
                if (monthOrders.length === 0) {
                   return <p className="text-center text-gray-400 py-6" style={{ fontSize: 13 }}>本月暂无订单记录</p>
                }

                return monthOrders.map(o => {
                  const meal = getMealById(o.mealId)
                  if (!meal) return null
                  const isCancelable = !isPastDeadline(getSchedulesForDate(o.date, o.session)[0]?.deadline) && o.date >= TODAY
                  
                  return (
                    <div key={o.id} className={`rounded-2xl p-4 border border-gray-100 flex gap-3 ${o.status === 'cancelled' ? 'bg-gray-50 opacity-60' : 'bg-white shadow-sm'}`}>
                      <div className="w-16 h-16 rounded-xl bg-gray-50 flex items-center justify-center shrink-0 overflow-hidden">
                        {meal.coverImage ? <img src={meal.coverImage} className="w-full h-full object-cover"/> : <span className="text-3xl">{meal.emoji}</span>}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                         <div>
                           <div className="flex items-center justify-between mb-1">
                             <p className="text-gray-900 font-bold truncate pr-2" style={{ fontSize: 15 }}>{meal.name}</p>
                             <span className={`shrink-0 text-[11px] px-2 py-0.5 rounded-md ${o.status === 'cancelled' ? 'bg-gray-200 text-gray-500' : 'bg-green-100 text-green-600'}`}>
                                {o.status === 'cancelled' ? '已退单' : '已定'}
                             </span>
                           </div>
                            <div className="flex items-center gap-2">
                              <p className="text-gray-500" style={{ fontSize: 12 }}>{formatDate(o.date)}</p>
                              <span className="text-gray-300" style={{ fontSize: 10 }}>|</span>
                              <p className="text-gray-400" style={{ fontSize: 11 }}>截止: {getSchedulesForDate(o.date, o.session)[0]?.deadline.split(' ')[1]}</p>
                            </div>
                         </div>
                         <div className="flex items-end justify-between mt-2">
                           <span className={`${o.status === 'cancelled' ? 'text-gray-400' : 'text-orange-500'} font-bold`} style={{ fontSize: 14 }}>
                             ¥{o.amount}
                           </span>
                           {o.status === 'active' && isCancelable && (
                              <button 
                                onClick={() => { setCancelDate(o.date); setShowCancelModal(true); }}
                                className="px-3 py-1.5 rounded-lg border border-red-200 text-red-500 bg-red-50 active:bg-red-100 transition-colors" 
                                style={{ fontSize: 12, fontWeight: 500 }}
                              >
                                退单
                              </button>
                           )}
                           {o.status === 'active' && !isCancelable && (
                             <span className="text-gray-400" style={{ fontSize: 12 }}>已过退单时间</span>
                           )}
                         </div>
                      </div>
                    </div>
                  )
                })
             })()}
          </div>
        </div>
      </div>

      {/* Cancel Order Modal */}
      {showCancelModal && cancelDate && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => { setShowCancelModal(false); setCancelDate(null) }} />
          <div className="relative bg-white w-full max-w-[430px] rounded-t-3xl p-6">
            <div className="flex items-center justify-between mb-5">
              <p className="text-gray-900" style={{ fontSize: 18, fontWeight: 600 }}>{formatDate(cancelDate)} 订餐详情</p>
              <button onClick={() => { setShowCancelModal(false); setCancelDate(null) }} className="p-2 rounded-xl bg-gray-100">
                <X size={16} className="text-gray-500" />
              </button>
            </div>
            
            <div className="space-y-3 mb-6 max-h-[50vh] overflow-y-auto">
              {getOrdersForStudent(CURRENT_STUDENT_ID, cancelDate, ACTIVE_SESSION).map(o => {
                const meal = getMealById(o.mealId)
                return (
                  <div key={o.id} className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-gray-100">
                     <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center overflow-hidden shrink-0">
                      {meal?.coverImage ? <img src={meal.coverImage} className="w-full h-full object-cover" /> : <span className="text-2xl">{meal?.emoji}</span>}
                     </div>
                     <div className="flex-1">
                        <p className="text-gray-900 font-medium" style={{ fontSize: 14 }}>{meal?.name}</p>
                        <p className="text-gray-500" style={{ fontSize: 12 }}>¥{meal?.price}</p>
                     </div>
                     <div className="px-3 py-1 rounded-lg bg-green-100 text-green-600 text-[11px] font-medium">已定</div>
                  </div>
                )
              })}
            </div>
            {isPastDeadline(getSchedulesForDate(cancelDate || '')[0]?.deadline || '') || (cancelDate || '') < TODAY ? (
              <button disabled className="w-full py-3.5 rounded-xl bg-gray-100 text-gray-400 font-medium" style={{ fontSize: 15 }}>已过退单时间</button>
            ) : (
              <button onClick={submitCancel} className="w-full py-3.5 rounded-xl bg-red-50 text-red-500 font-medium border border-red-100 active:bg-red-100" style={{ fontSize: 15 }}>
                一键退单 (退回原支付账户)
              </button>
            )}
          </div>
        </div>
      )}

      {/* Order Confirm Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowOrderModal(false)} />
          <div className="relative bg-white w-full max-w-[430px] rounded-t-3xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100 shrink-0">
              <p className="text-gray-900" style={{ fontSize: 18, fontWeight: 700 }}>
                {orderTargetDates.length > 1 ? `批量订餐 (${orderTargetDates.length}天)` : '选择餐品'}
              </p>
              <button onClick={() => setShowOrderModal(false)} className="p-2 rounded-xl bg-gray-100">
                <X size={16} className="text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 bg-gray-50">
              <div className="space-y-4">
                {orderTargetDates.sort().map(date => {
                  const daySchedules = getSchedulesForDate(date)
                  const selectedMealIds = batchMeals[date] || []

                  return (
                    <div key={date} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                      <div className="bg-white px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-gray-800 font-semibold" style={{ fontSize: 14 }}>{formatDate(date)}</span>
                          <span className="text-red-400" style={{ fontSize: 10, fontWeight: 500 }}>
                            截止下单: {daySchedules[0]?.deadline || '未设置'}
                          </span>
                        </div>
                        {orderTargetDates.length > 1 && (
                          <button onClick={() => handleRemoveDateFromOrder(date)} className="text-gray-400 p-1 bg-gray-100 rounded-lg">
                            <X size={12} />
                          </button>
                        )}
                      </div>
                      <div className="p-3 space-y-2">
                        {daySchedules.map(si => {
                          const m = getMealById(si.mealId)
                          if (!m) return null
                          const isChosen = selectedMealIds.includes(si.mealId)
                          return (
                            <button
                              key={si.id}
                              onClick={() => handleToggleMealForDate(date, si.mealId)}
                              className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${
                                isChosen ? 'border-orange-400 bg-orange-50' : 'border-gray-100 bg-white'
                              }`}
                            >
                              <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center shrink-0">
                                {m.coverImage ? <img src={m.coverImage} className="w-full h-full object-cover rounded-xl" /> : <span className="text-2xl">{m.emoji}</span>}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 mb-1">
                                  <span className={`px-1.5 py-0.5 rounded text-[10px] ${m.mealType === 'single' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
                                    {m.mealType === 'single' ? '单品' : '套餐'}
                                  </span>
                                  <p className="text-gray-900 font-medium truncate" style={{ fontSize: 14 }}>{m.name}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-orange-500 font-bold" style={{ fontSize: 14 }}>¥{m.price}</span>
                                </div>
                              </div>
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${isChosen ? 'border-orange-500 bg-orange-500' : 'border-gray-300'}`}>
                                {isChosen && <Check size={12} className="text-white" />}
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="px-6 pb-8 pt-4 border-t border-gray-100 shrink-0 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
              <div className="flex justify-between items-end mb-4">
                <span className="text-gray-500" style={{ fontSize: 14 }}>共 {totalOrderCount} 件</span>
                <span className="text-orange-500 font-bold" style={{ fontSize: 24 }}>¥{totalOrderAmount}</span>
              </div>
              <button
                onClick={handleSubmitOrders}
                disabled={orderTargetDates.length === 0 || totalOrderCount === 0}
                className="w-full py-3.5 rounded-2xl bg-orange-500 text-white disabled:opacity-50 active:bg-orange-600 shadow-sm"
                style={{ fontSize: 16, fontWeight: 600 }}
              >
                {totalOrderCount === 0 ? '请选择餐品' : '确认支付'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800/90 backdrop-blur-sm text-white px-5 py-3 rounded-2xl z-[100] shadow-xl text-sm font-medium">
          {toast}
        </div>
      )}
    </div>
  )
}
