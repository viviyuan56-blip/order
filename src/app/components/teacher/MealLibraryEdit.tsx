import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useAppContext } from '../../context/AppContext'
import { ArrowLeft, Check, ImagePlus, X as XIcon, Zap } from 'lucide-react'
import { Session, MealTag, TAG_LABELS, TAG_COLORS, TAG_TEXT_COLORS, TAG_BG_COLORS, SESSION_LABELS } from '../../data/mockData'
import type { Meal, MealType } from '../../data/mockData'

const sessionOptions: Session[] = ['breakfast', 'lunch', 'dinner']
const tagOptions: MealTag[] = ['halal', 'allergy-free', 'vegetarian']
const emojiOptions = ['🍖','🐟','🍅','🍗','🥩','🥘','🌿','🥚','🥢','🫘','🍜','🍲','🥗','🍱','🍛','🥬','🍚','🫕']

export function MealLibraryEdit() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { meals, addMeal, updateMeal } = useAppContext()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const editId = searchParams.get('id')
  const existing = editId ? meals.find(m => m.id === editId) : null

  const [mealType, setMealType] = useState<MealType>('combo')
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [selectedSessions, setSelectedSessions] = useState<Session[]>(['lunch'])
  const [selectedTags, setSelectedTags] = useState<MealTag[]>([])
  const [emoji, setEmoji] = useState('🍖')
  const [coverImage, setCoverImage] = useState<string | undefined>(undefined)
  const [saved, setSaved] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Combo component selection
  const [selectedComponents, setSelectedComponents] = useState<string[]>([])
  const [autoPricing, setAutoPricing] = useState(true)

  // Single items available to be components
  const singleItems = meals.filter(m => m.mealType === 'single' && m.id !== editId)

  useEffect(() => {
    if (existing) {
      setMealType(existing.mealType || 'combo')
      setName(existing.name)
      setPrice(String(existing.price))
      setDescription(existing.description)
      setSelectedSessions(existing.sessions)
      setSelectedTags(existing.tags)
      setEmoji(existing.emoji)
      setCoverImage(existing.coverImage)
      setSelectedComponents(existing.components || [])
    }
  }, [editId])

  // Auto price computation for combos from selected single item IDs
  const autoComputedPrice = selectedComponents.reduce((sum, compName) => {
    const found = singleItems.find(m => m.name === compName)
    return sum + (found?.price || 0)
  }, 0)

  useEffect(() => {
    if (mealType === 'combo' && autoPricing && selectedComponents.length > 0) {
      setPrice(String(autoComputedPrice))
    }
  }, [autoPricing, selectedComponents, mealType, autoComputedPrice])

  const toggleSession = (s: Session) => {
    setSelectedSessions(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    )
  }

  const toggleTag = (t: MealTag) => {
    setSelectedTags(prev =>
      prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]
    )
  }

  const toggleComponent = (name: string) => {
    setSelectedComponents(prev =>
      prev.includes(name) ? prev.filter(x => x !== name) : [...prev, name]
    )
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrors(prev => ({ ...prev, image: '请上传图片文件' }))
      return
    }
    const reader = new FileReader()
    reader.onload = (ev) => {
      setCoverImage(ev.target?.result as string)
      setErrors(prev => ({ ...prev, image: '' }))
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveImage = () => {
    setCoverImage(undefined)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!name.trim()) e.name = '请输入餐品名称'
    if (!price || isNaN(Number(price)) || Number(price) <= 0) e.price = '请输入有效价格'
    if (selectedSessions.length === 0) e.sessions = '请选择至少一个餐段'
    return e
  }

  const handleSave = () => {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    const meal: Meal = {
      id: existing?.id || `m${Date.now()}`,
      name: name.trim(),
      price: Number(price),
      sessions: selectedSessions,
      tags: selectedTags,
      description: description.trim() || '暂无描述',
      emoji,
      mealType,
      components: mealType === 'combo' ? selectedComponents : undefined,
      coverImage,
    }
    if (existing) updateMeal(meal)
    else addMeal(meal)
    setSaved(true)
    setTimeout(() => navigate('/teacher/library'), 800)
  }

  return (
    <div className="p-4 space-y-4">
      {/* Back button */}
      <button
        onClick={() => navigate('/teacher/library')}
        className="flex items-center gap-1 text-gray-500"
        style={{ fontSize: 14 }}
      >
        <ArrowLeft size={16} />返回餐品库
      </button>

      {/* Meal type selector */}
      <div className="bg-white border border-gray-100 rounded-xl p-4">
        <label className="text-gray-500 mb-3 block" style={{ fontSize: 13 }}>餐品类型 *</label>
        <div className="flex gap-3">
          {([['single', '单品', '🥢', '独立菜品，如红烧肉、米饭'], ['combo', '套餐', '🍱', '多品组合，如红烧肉+米饭+汤']] as const).map(([key, label, icon, desc]) => (
            <button
              key={key}
              onClick={() => {
                setMealType(key)
                if (key === 'single') { setSelectedComponents([]); setAutoPricing(false) }
              }}
              className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border-2 transition-colors ${
                mealType === key
                  ? key === 'single'
                    ? 'border-blue-400 bg-blue-50'
                    : 'border-orange-400 bg-orange-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <span style={{ fontSize: 22 }}>{icon}</span>
              <span className={mealType === key ? (key === 'single' ? 'text-blue-600' : 'text-orange-600') : 'text-gray-700'} style={{ fontSize: 14, fontWeight: 600 }}>{label}</span>
              <span className="text-gray-400 text-center" style={{ fontSize: 10 }}>{desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Cover image / emoji picker */}
      <div className="bg-white border border-gray-100 rounded-xl p-4">
        <p className="text-gray-500 mb-3" style={{ fontSize: 13 }}>封面图片</p>

        {/* Preview */}
        <div className="flex items-center gap-4 mb-4">
          <div className="w-20 h-20 rounded-2xl bg-orange-50 flex items-center justify-center overflow-hidden flex-shrink-0 border border-orange-100">
            {coverImage
              ? <img src={coverImage} className="w-full h-full object-cover" alt="封面" />
              : <span className="text-4xl">{emoji}</span>
            }
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 bg-orange-500 text-white rounded-xl px-4 py-2"
              style={{ fontSize: 13 }}
            >
              <ImagePlus size={14} />上传图片
            </button>
            {coverImage && (
              <button
                onClick={handleRemoveImage}
                className="flex items-center gap-2 border border-red-200 text-red-400 rounded-xl px-4 py-2"
                style={{ fontSize: 13 }}
              >
                <XIcon size={14} />移除图片
              </button>
            )}
            <p className="text-gray-400" style={{ fontSize: 11 }}>
              {coverImage ? '已上传图片，家长将看到此图片' : '未上传时显示下方图标'}
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />
        {errors.image && <p className="text-red-500 mb-2" style={{ fontSize: 12 }}>{errors.image}</p>}

        {/* Emoji picker */}
        {!coverImage && (
          <>
            <p className="text-gray-400 mb-2" style={{ fontSize: 12 }}>或选择图标（未上传图片时显示）</p>
            <div className="flex flex-wrap gap-2">
              {emojiOptions.map(e => (
                <button
                  key={e}
                  onClick={() => setEmoji(e)}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border-2 transition-colors ${
                    emoji === e ? 'border-orange-400 bg-orange-50' : 'border-transparent bg-gray-50'
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Name */}
      <div className="bg-white border border-gray-100 rounded-xl p-4">
        <label className="text-gray-500 mb-2 block" style={{ fontSize: 13 }}>餐品名称 *</label>
        <input
          value={name}
          onChange={e => { setName(e.target.value); setErrors(prev => ({ ...prev, name: '' })) }}
          placeholder={mealType === 'single' ? '如：红烧肉（单品）' : '如：红烧肉套餐'}
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 outline-none text-gray-800"
          style={{ fontSize: 14 }}
        />
        {errors.name && <p className="text-red-500 mt-1" style={{ fontSize: 12 }}>{errors.name}</p>}
      </div>

      {/* Combo: component selection */}
      {mealType === 'combo' && (
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <label className="text-gray-500" style={{ fontSize: 13 }}>包含单品（可选）</label>
            <span className="text-orange-500 bg-orange-50 rounded-full px-2 py-0.5" style={{ fontSize: 11 }}>
              已选 {selectedComponents.length} 项
            </span>
          </div>

          {singleItems.length > 0 ? (
            <div className="space-y-2">
              {singleItems.map(item => {
                const isSelected = selectedComponents.includes(item.name)
                return (
                  <button
                    key={item.id}
                    onClick={() => toggleComponent(item.name)}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-xl border transition-colors ${
                      isSelected ? 'border-orange-400 bg-orange-50' : 'border-gray-200'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-lg flex-shrink-0">
                      {item.emoji}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-gray-800" style={{ fontSize: 13 }}>{item.name}</p>
                      <p className="text-orange-500" style={{ fontSize: 11 }}>¥{item.price}</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      isSelected ? 'border-orange-500 bg-orange-500' : 'border-gray-300'
                    }`}>
                      {isSelected && <Check size={11} className="text-white" />}
                    </div>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-gray-400" style={{ fontSize: 13 }}>暂无单品可选</p>
              <button
                onClick={() => navigate('/teacher/library/edit')}
                className="mt-2 flex items-center gap-1 text-orange-500 mx-auto border border-orange-200 rounded-full px-3 py-1.5"
                style={{ fontSize: 12 }}
              >
                <Zap size={12} />先创建单品
              </button>
            </div>
          )}

          {selectedComponents.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <p className="text-gray-500" style={{ fontSize: 12 }}>
                  已选：{selectedComponents.join(' + ')}
                </p>
                <p className="text-orange-500" style={{ fontSize: 13, fontWeight: 600 }}>
                  合计 ¥{autoComputedPrice}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Price */}
      <div className="bg-white border border-gray-100 rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <label className="text-gray-500" style={{ fontSize: 13 }}>定价（元）*</label>
          {mealType === 'combo' && selectedComponents.length > 0 && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => setAutoPricing(true)}
                className={`px-2 py-1 rounded-lg text-center transition-colors ${autoPricing ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'}`}
                style={{ fontSize: 11 }}
              >
                自动
              </button>
              <button
                onClick={() => setAutoPricing(false)}
                className={`px-2 py-1 rounded-lg text-center transition-colors ${!autoPricing ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'}`}
                style={{ fontSize: 11 }}
              >
                手动
              </button>
            </div>
          )}
        </div>
        {mealType === 'combo' && autoPricing && selectedComponents.length > 0 ? (
          <div className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 flex items-center gap-2">
            <span className="text-orange-500" style={{ fontSize: 14 }}>¥</span>
            <span className="text-gray-800" style={{ fontSize: 14, fontWeight: 500 }}>{autoComputedPrice}</span>
            <span className="text-gray-400 ml-1" style={{ fontSize: 12 }}>（按所选单品合计自动计算）</span>
          </div>
        ) : (
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-500" style={{ fontSize: 14 }}>¥</span>
            <input
              type="number"
              value={price}
              onChange={e => { setPrice(e.target.value); setErrors(prev => ({ ...prev, price: '' })) }}
              placeholder="0.00"
              className="w-full border border-gray-200 rounded-xl pl-8 pr-4 py-2.5 outline-none text-gray-800"
              style={{ fontSize: 14 }}
              min="0"
              step="0.5"
            />
          </div>
        )}
        {errors.price && <p className="text-red-500 mt-1" style={{ fontSize: 12 }}>{errors.price}</p>}
      </div>

      {/* Description */}
      <div className="bg-white border border-gray-100 rounded-xl p-4">
        <label className="text-gray-500 mb-2 block" style={{ fontSize: 13 }}>内容描述</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder={mealType === 'single' ? '如：精选五花肉，酱香浓郁' : '如：红烧肉、米饭、炒时蔬、蛋花汤'}
          rows={3}
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 outline-none text-gray-800 resize-none"
          style={{ fontSize: 14 }}
        />
      </div>

      {/* Sessions */}
      <div className="bg-white border border-gray-100 rounded-xl p-4">
        <label className="text-gray-500 mb-3 block" style={{ fontSize: 13 }}>默认餐段 *</label>
        <div className="flex gap-2">
          {sessionOptions.map(s => (
            <button
              key={s}
              onClick={() => { toggleSession(s); setErrors(prev => ({ ...prev, sessions: '' })) }}
              className={`flex-1 py-2 rounded-xl border transition-colors ${
                selectedSessions.includes(s)
                  ? 'bg-orange-500 text-white border-orange-500'
                  : 'bg-white text-gray-500 border-gray-200'
              }`}
              style={{ fontSize: 13 }}
            >
              {SESSION_LABELS[s]}
            </button>
          ))}
        </div>
        {errors.sessions && <p className="text-red-500 mt-1" style={{ fontSize: 12 }}>{errors.sessions}</p>}
      </div>



      {/* Save button */}
      <button
        onClick={handleSave}
        className={`w-full py-3 rounded-xl text-white transition-colors ${
          saved ? 'bg-green-500' : 'bg-orange-500 active:bg-orange-600'
        }`}
        style={{ fontSize: 15, fontWeight: 500 }}
      >
        {saved ? '✓ 已保存' : (existing ? '保存修改' : `创建${mealType === 'single' ? '单品' : '套餐'}`)}
      </button>
    </div>
  )
}
