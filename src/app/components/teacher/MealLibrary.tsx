import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAppContext } from '../../context/AppContext'
import { Plus, Search, Pencil, Trash2, ChevronRight } from 'lucide-react'
import { Session, TAG_LABELS, TAG_COLORS, SESSION_LABELS, SESSION_COLORS } from '../../data/mockData'
import type { MealTag, MealType } from '../../data/mockData'

const sessions: { key: 'all' | Session; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'breakfast', label: '早餐' },
  { key: 'lunch', label: '午餐' },
  { key: 'dinner', label: '晚餐' },
]

const typeFilters: { key: 'all' | MealType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'single', label: '单品' },
  { key: 'combo', label: '套餐' },
]

export function MealLibrary() {
  const { meals, deleteMeal } = useAppContext()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [sessionFilter, setSessionFilter] = useState<'all' | Session>('all')
  const [typeFilter, setTypeFilter] = useState<'all' | MealType>('all')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const filtered = meals.filter(m => {
    const matchQuery = m.name.includes(query) || m.description.includes(query)
    const matchSession = sessionFilter === 'all' || m.sessions.includes(sessionFilter)
    const matchType = typeFilter === 'all' || m.mealType === typeFilter
    return matchQuery && matchSession && matchType
  })

  const handleDelete = (id: string) => {
    if (deleteConfirm === id) {
      deleteMeal(id)
      setDeleteConfirm(null)
    } else {
      setDeleteConfirm(id)
    }
  }

  return (
    <div className="p-4 space-y-3">
      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="搜索餐品名称..."
          className="w-full bg-white border border-gray-100 rounded-xl pl-9 pr-4 py-2.5 text-gray-800 outline-none placeholder-gray-400"
          style={{ fontSize: 14 }}
        />
      </div>

      {/* Type filter + Create button row */}
      <div className="flex items-center gap-2">
        <div className="flex gap-1.5 flex-1">
          {typeFilters.map(t => (
            <button
              key={t.key}
              onClick={() => setTypeFilter(t.key)}
              className={`px-3 py-1.5 rounded-full border transition-colors ${
                typeFilter === t.key
                  ? t.key === 'single'
                    ? 'bg-blue-500 text-white border-blue-500'
                    : t.key === 'combo'
                    ? 'bg-orange-500 text-white border-orange-500'
                    : 'bg-gray-700 text-white border-gray-700'
                  : 'bg-white text-gray-500 border-gray-200'
              }`}
              style={{ fontSize: 12 }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => navigate('/teacher/library/edit')}
          className="flex items-center gap-1 bg-orange-500 text-white rounded-full px-4 py-1.5"
          style={{ fontSize: 13 }}
        >
          <Plus size={14} />
          创建
        </button>
      </div>

      {/* Session filter */}
      <div className="flex gap-2 overflow-x-auto pb-0.5">
        {sessions.map(s => (
          <button
            key={s.key}
            onClick={() => setSessionFilter(s.key)}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full border transition-colors ${
              sessionFilter === s.key
                ? 'bg-gray-700 text-white border-gray-700'
                : 'bg-white text-gray-500 border-gray-200'
            }`}
            style={{ fontSize: 13 }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Stats bar */}
      <div className="bg-orange-50 border border-orange-100 rounded-xl px-4 py-2.5 flex items-center justify-between">
        <span className="text-gray-600" style={{ fontSize: 13 }}>
          共 <span className="text-orange-500">{filtered.length}</span> 个餐品
          {typeFilter !== 'all' && (
            <span className="text-gray-400 ml-1">（{typeFilter === 'single' ? '单品' : '套餐'}）</span>
          )}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-gray-400" style={{ fontSize: 12 }}>
            套餐 {filtered.filter(m => m.mealType === 'combo').length} · 单品 {filtered.filter(m => m.mealType === 'single').length}
          </span>
        </div>
      </div>

      {/* Meal list */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-gray-400">
          <span className="text-5xl mb-3">🥗</span>
          <p style={{ fontSize: 14 }}>暂无符合条件的餐品</p>
          <button
            onClick={() => { setQuery(''); setSessionFilter('all'); setTypeFilter('all') }}
            className="mt-3 text-orange-500 border border-orange-200 rounded-full px-4 py-1.5"
            style={{ fontSize: 13 }}
          >
            清除筛选
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(meal => (
            <div key={meal.id} className="bg-white border border-gray-100 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-2xl flex-shrink-0 overflow-hidden">
                  {meal.coverImage
                    ? <img src={meal.coverImage} className="w-full h-full object-cover" alt={meal.name} />
                    : meal.emoji
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {/* Type badge */}
                    <span
                      className={`rounded-full px-1.5 py-0.5 flex-shrink-0 ${
                        meal.mealType === 'single'
                          ? 'bg-blue-50 text-blue-500'
                          : 'bg-orange-50 text-orange-500'
                      }`}
                      style={{ fontSize: 10 }}
                    >
                      {meal.mealType === 'single' ? '单品' : '套餐'}
                    </span>
                    <span className="text-gray-900 truncate" style={{ fontSize: 15, fontWeight: 500 }}>{meal.name}</span>
                    <span className="text-orange-500 ml-auto" style={{ fontSize: 15, fontWeight: 600 }}>¥{meal.price}</span>
                  </div>
                  <p className="text-gray-500 truncate mb-2" style={{ fontSize: 12 }}>{meal.description}</p>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {meal.sessions.map(s => (
                      <span key={s} className={`${SESSION_COLORS[s]} rounded-full px-2 py-0.5`} style={{ fontSize: 11 }}>
                        {SESSION_LABELS[s]}
                      </span>
                    ))}
                    {meal.tags.map((tag: MealTag) => (
                      <span key={tag} className={`border ${TAG_COLORS[tag]} rounded-full px-2 py-0.5`} style={{ fontSize: 11 }}>
                        {TAG_LABELS[tag]}
                      </span>
                    ))}
                  </div>
                  {/* Combo components */}
                  {meal.mealType === 'combo' && meal.components && meal.components.length > 0 && (
                    <p className="text-gray-400 mt-1" style={{ fontSize: 11 }}>
                      含：{meal.components.join(' · ')}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-gray-50">
                <button
                  onClick={() => navigate(`/teacher/library/edit?id=${meal.id}`)}
                  className="flex items-center gap-1 text-gray-500 border border-gray-200 rounded-full px-3 py-1.5 active:bg-gray-50"
                  style={{ fontSize: 12 }}
                >
                  <Pencil size={12} />编辑
                </button>
                <button
                  onClick={() => handleDelete(meal.id)}
                  className={`flex items-center gap-1 rounded-full px-3 py-1.5 transition-colors ${
                    deleteConfirm === meal.id
                      ? 'bg-red-500 text-white'
                      : 'text-red-400 border border-red-200 active:bg-red-50'
                  }`}
                  style={{ fontSize: 12 }}
                >
                  <Trash2 size={12} />
                  {deleteConfirm === meal.id ? '确认删除' : '删除'}
                </button>
                {deleteConfirm === meal.id && (
                  <button
                    onClick={() => setDeleteConfirm(null)}
                    className="text-gray-400 border border-gray-200 rounded-full px-3 py-1.5"
                    style={{ fontSize: 12 }}
                  >
                    取消
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick guide */}
      <div
        className="bg-white border border-gray-100 rounded-xl px-4 py-3 flex items-center gap-2 active:bg-gray-50"
        onClick={() => navigate('/teacher/library/edit')}
      >
        <span style={{ fontSize: 13 }} className="text-gray-500 flex-1">📋 餐品库是排餐日历的物料基础，支持单品和套餐，可在排餐时快速引用</span>
        <ChevronRight size={14} className="text-gray-400" />
      </div>
    </div>
  )
}
