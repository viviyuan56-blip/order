export const TODAY = '2026-03-27'
export const DEMO_TIME = '09:00'
export const CURRENT_STUDENT_ID = 's1'

export type Session = 'breakfast' | 'lunch' | 'dinner'
export type MealTag = 'halal' | 'allergy-free' | 'vegetarian'
export type MealType = 'single' | 'combo'
export type OrderStatus = 'active' | 'cancelled' | 'completed'
export type ScheduleStatus = 'draft' | 'published' | 'unpublished'

export interface Meal {
  id: string
  name: string
  price: number
  sessions: Session[]
  tags: MealTag[]
  description: string
  emoji: string
  mealType: MealType
  components?: string[]   // for combo: list of component names; for single: empty
  coverImage?: string  // base64 or object URL uploaded by teacher
}

export interface ScheduleItem {
  id: string
  date: string
  session: Session
  mealId: string
  deadline: string
  capacity: number
  remaining: number
  status: ScheduleStatus
}

export interface Class {
  id: string
  name: string
}

export interface Student {
  id: string
  name: string
  classId: string
  parentName: string
  avatar: string
}

export interface Order {
  id: string
  studentId: string
  scheduleItemId: string
  date: string
  session: Session
  mealId: string
  mealName: string
  amount: number
  status: OrderStatus
  isProxy: boolean
  createdAt: string
}

export const classes: Class[] = [
  { id: 'c1', name: '小班一班' },
  { id: 'c2', name: '小班二班' },
  { id: 'c3', name: '中班一班' },
  { id: 'c4', name: '大班一班' },
]

export const students: Student[] = [
  { id: 's1', name: '李小明', classId: 'c1', parentName: '李爸爸', avatar: '🧒' },
  { id: 's2', name: '王小红', classId: 'c1', parentName: '王妈妈', avatar: '👧' },
  { id: 's3', name: '张阳阳', classId: 'c1', parentName: '张先生', avatar: '🧒' },
  { id: 's4', name: '刘佳佳', classId: 'c2', parentName: '刘妈妈', avatar: '👧' },
  { id: 's5', name: '赵文博', classId: 'c2', parentName: '赵爸爸', avatar: '🧒' },
  { id: 's6', name: '陈小花', classId: 'c3', parentName: '陈妈妈', avatar: '👧' },
  { id: 's7', name: '周大山', classId: 'c3', parentName: '周爸爸', avatar: '🧒' },
  { id: 's8', name: '吴静静', classId: 'c4', parentName: '吴妈妈', avatar: '👧' },
  { id: 's9', name: '郑浩然', classId: 'c4', parentName: '郑爸爸', avatar: '🧒' },
  { id: 's10', name: '林可可', classId: 'c1', parentName: '林妈妈', avatar: '👧' },
]

export const initialMeals: Meal[] = [
  { id: 'm1', name: '红烧肉套餐', price: 15, sessions: ['lunch'], tags: [], description: '红烧肉、米饭、炒时蔬、紫菜蛋花汤', emoji: '🍖', mealType: 'combo', components: ['红烧肉', '米饭', '炒时蔬', '紫菜蛋花汤'] },
  { id: 'm2', name: '清蒸鱼套餐', price: 18, sessions: ['lunch'], tags: [], description: '清蒸鲈鱼、米饭、青菜、豆腐汤', emoji: '🐟', mealType: 'combo', components: ['清蒸鲈鱼', '米饭', '青菜', '豆腐汤'] },
  { id: 'm3', name: '番茄炒蛋套餐', price: 12, sessions: ['lunch'], tags: ['vegetarian'], description: '番茄炒鸡蛋、米饭、炒时蔬、玉米浓汤', emoji: '🍅', mealType: 'combo', components: ['番茄炒鸡蛋', '米饭', '炒时蔬', '玉米浓汤'] },
  { id: 'm4', name: '宫保鸡丁套餐', price: 14, sessions: ['lunch'], tags: [], description: '宫保鸡丁、米饭、冬瓜汤', emoji: '🍗', mealType: 'combo', components: ['宫保鸡丁', '米饭', '冬瓜汤'] },
  { id: 'm5', name: '红烧排骨套餐', price: 16, sessions: ['lunch'], tags: [], description: '红烧排骨、米饭、青菜豆腐', emoji: '🥩', mealType: 'combo', components: ['红烧排骨', '米饭', '青菜豆腐'] },
  { id: 'm6', name: '清真牛肉套餐', price: 18, sessions: ['lunch'], tags: ['halal'], description: '清真牛肉烩、米饭、蒸蛋羹（清真认证）', emoji: '🥘', mealType: 'combo', components: ['清真牛肉烩', '米饭', '蒸蛋羹'] },
  { id: 'm7', name: '过敏友好套餐', price: 14, sessions: ['lunch'], tags: ['allergy-free'], description: '蒸南瓜、米饭、玉米浓汤（无常见过敏原）', emoji: '🌿', mealType: 'combo', components: ['蒸南瓜', '米饭', '玉米浓汤'] },
  { id: 'm8', name: '营养早餐套餐', price: 8, sessions: ['breakfast'], tags: [], description: '小米粥、包子×2、鸡蛋、小咸菜', emoji: '🥚', mealType: 'combo', components: ['小米粥', '包子×2', '鸡蛋', '小咸菜'] },
  { id: 'm9', name: '鱼香肉丝套餐', price: 13, sessions: ['lunch'], tags: [], description: '鱼香肉丝、米饭、酸辣土豆丝', emoji: '🥢', mealType: 'combo', components: ['鱼香肉丝', '米饭', '酸辣土豆丝'] },
  { id: 'm10', name: '麻婆豆腐套餐', price: 12, sessions: ['lunch'], tags: ['vegetarian'], description: '麻婆豆腐、米饭、清炒青菜', emoji: '🫘', mealType: 'combo', components: ['麻婆豆腐', '米饭', '清炒青菜'] },
  // Single item meals
  { id: 'm11', name: '红烧肉（单品）', price: 8, sessions: ['lunch'], tags: [], description: '精选五花肉，酱香浓郁，入口即化', emoji: '🥩', mealType: 'single' },
  { id: 'm12', name: '清蒸鲈鱼（单品）', price: 10, sessions: ['lunch'], tags: [], description: '新鲜鲈鱼清蒸，鲜嫩多汁', emoji: '🐟', mealType: 'single' },
  { id: 'm13', name: '炒时蔬（单品）', price: 4, sessions: ['lunch', 'dinner'], tags: ['vegetarian'], description: '新鲜应季时蔬，清炒爽口', emoji: '🥬', mealType: 'single' },
  { id: 'm14', name: '白米饭（单品）', price: 2, sessions: ['breakfast', 'lunch', 'dinner'], tags: [], description: '东北大米精选，软糯香甜', emoji: '🍚', mealType: 'single' },
  { id: 'm15', name: '蒸蛋羹（单品）', price: 5, sessions: ['breakfast', 'lunch'], tags: [], description: '嫩滑蒸蛋羹，营养丰富易消化', emoji: '🥚', mealType: 'single' },
]

// March 2026 weekdays
const marchWeekdays = [
  '2026-03-02','2026-03-03','2026-03-04','2026-03-05','2026-03-06',
  '2026-03-09','2026-03-10','2026-03-11','2026-03-12','2026-03-13',
  '2026-03-16','2026-03-17','2026-03-18','2026-03-19','2026-03-20',
  '2026-03-23','2026-03-24','2026-03-25','2026-03-26','2026-03-27',
  '2026-03-28','2026-03-29',  // weekend days - now supported
  '2026-03-30','2026-03-31',
]

const lunchMealRotation = ['m1','m2','m3','m4','m5','m9','m10','m1','m2','m4','m5','m3','m1','m9','m2','m4','m5','m3','m1','m5','m6','m7','m9','m10']
const lunchCapacities = [50,48,52,50,45,50,50,50,48,52,50,45,50,50,48,52,50,45,50,48,40,40,50,50]

export const initialSchedule: ScheduleItem[] = [
  // Breakfast items for some days
  { id: 'si-2026-03-03-breakfast', date: '2026-03-03', session: 'breakfast', mealId: 'm8', deadline: '2026-03-03 07:30', capacity: 30, remaining: 5, status: 'published' },
  { id: 'si-2026-03-10-breakfast', date: '2026-03-10', session: 'breakfast', mealId: 'm8', deadline: '2026-03-10 07:30', capacity: 30, remaining: 8, status: 'published' },
  { id: 'si-2026-03-17-breakfast', date: '2026-03-17', session: 'breakfast', mealId: 'm8', deadline: '2026-03-17 07:30', capacity: 30, remaining: 12, status: 'published' },
  { id: 'si-2026-03-24-breakfast', date: '2026-03-24', session: 'breakfast', mealId: 'm8', deadline: '2026-03-24 07:30', capacity: 30, remaining: 15, status: 'published' },
  // Lunch items for all days (including weekends)
  ...marchWeekdays.map((date, i) => ({
    id: `si-${date}-lunch`,
    date,
    session: 'lunch' as Session,
    mealId: lunchMealRotation[i],
    deadline: date === '2026-03-27' ? `${date} 11:30` : `${date} 09:00`,
    capacity: lunchCapacities[i],
    remaining: i < 19 ? Math.floor(lunchCapacities[i] * 0.15) : lunchCapacities[i] - Math.floor(Math.random() * 10),
    status: (date === '2026-03-30' || date === '2026-03-31') ? 'draft' as ScheduleStatus : 'published' as ScheduleStatus,
  })),
  // Extra meal option for today (2026-03-27) - second lunch choice
  { id: 'si-2026-03-27-lunch-2', date: '2026-03-27', session: 'lunch', mealId: 'm4', deadline: '2026-03-27 11:30', capacity: 30, remaining: 22, status: 'published' },
  // Extra meal option for 2026-03-26 - second lunch choice
  { id: 'si-2026-03-26-lunch-2', date: '2026-03-26', session: 'lunch', mealId: 'm2', deadline: '2026-03-26 09:00', capacity: 25, remaining: 18, status: 'published' },
]

// s1 orders: missing 3/5, 3/12, 3/25, 3/27 (not ordered today yet)
const s1OrderedDates = [
  '2026-03-02','2026-03-03','2026-03-04','2026-03-06',
  '2026-03-09','2026-03-10','2026-03-11','2026-03-13',
  '2026-03-16','2026-03-17','2026-03-18','2026-03-19','2026-03-20',
  '2026-03-23','2026-03-24','2026-03-26',
]

const otherStudentOrders: Array<{studentId: string; date: string; session: Session}> = [
  {studentId:'s2',date:'2026-03-23',session:'lunch'},{studentId:'s2',date:'2026-03-24',session:'lunch'},
  {studentId:'s2',date:'2026-03-25',session:'lunch'},{studentId:'s2',date:'2026-03-26',session:'lunch'},
  {studentId:'s2',date:'2026-03-27',session:'lunch'},
  {studentId:'s3',date:'2026-03-23',session:'lunch'},{studentId:'s3',date:'2026-03-24',session:'lunch'},
  {studentId:'s3',date:'2026-03-26',session:'lunch'},
  {studentId:'s4',date:'2026-03-23',session:'lunch'},{studentId:'s4',date:'2026-03-24',session:'lunch'},
  {studentId:'s4',date:'2026-03-25',session:'lunch'},{studentId:'s4',date:'2026-03-27',session:'lunch'},
  {studentId:'s5',date:'2026-03-24',session:'lunch'},{studentId:'s5',date:'2026-03-25',session:'lunch'},
  {studentId:'s6',date:'2026-03-23',session:'lunch'},{studentId:'s6',date:'2026-03-25',session:'lunch'},
  {studentId:'s6',date:'2026-03-26',session:'lunch'},
  {studentId:'s7',date:'2026-03-23',session:'lunch'},{studentId:'s7',date:'2026-03-24',session:'lunch'},
  {studentId:'s7',date:'2026-03-25',session:'lunch'},{studentId:'s7',date:'2026-03-26',session:'lunch'},
  {studentId:'s7',date:'2026-03-27',session:'lunch'},
  {studentId:'s8',date:'2026-03-24',session:'lunch'},{studentId:'s8',date:'2026-03-26',session:'lunch'},
  {studentId:'s9',date:'2026-03-23',session:'lunch'},{studentId:'s9',date:'2026-03-24',session:'lunch'},
  {studentId:'s9',date:'2026-03-25',session:'lunch'},
  {studentId:'s10',date:'2026-03-23',session:'lunch'},{studentId:'s10',date:'2026-03-25',session:'lunch'},
  {studentId:'s10',date:'2026-03-27',session:'lunch'},
  // breakfast orders
  {studentId:'s1',date:'2026-03-03',session:'breakfast'},{studentId:'s2',date:'2026-03-03',session:'breakfast'},
  {studentId:'s3',date:'2026-03-10',session:'breakfast'},{studentId:'s1',date:'2026-03-17',session:'breakfast'},
  {studentId:'s4',date:'2026-03-24',session:'breakfast'},{studentId:'s5',date:'2026-03-24',session:'breakfast'},
]

let orderCounter = 1
const buildOrder = (studentId: string, date: string, session: Session): Order => {
  const si = initialSchedule.find(s => s.date === date && s.session === session)!
  const meal = initialMeals.find(m => m.id === si.mealId)!
  return {
    id: `o${orderCounter++}`,
    studentId,
    scheduleItemId: si.id,
    date,
    session,
    mealId: si.mealId,
    mealName: meal.name,
    amount: meal.price,
    status: date < TODAY ? 'completed' : 'active',
    isProxy: false,
    createdAt: `${date}T08:30:00`,
  }
}

export const initialOrders: Order[] = [
  ...s1OrderedDates.map(date => buildOrder('s1', date, 'lunch')),
  ...otherStudentOrders.map(({ studentId, date, session }) => buildOrder(studentId, date, session)),
]

export const TAG_LABELS: Record<MealTag, string> = {
  halal: '清真',
  'allergy-free': '无过敏原',
  vegetarian: '素食',
}

export const TAG_COLORS: Record<MealTag, string> = {
  halal: 'bg-green-50 text-green-600 border-green-200',
  'allergy-free': 'bg-blue-50 text-blue-600 border-blue-200',
  vegetarian: 'bg-emerald-50 text-emerald-600 border-emerald-200',
}

export const TAG_TEXT_COLORS: Record<MealTag, string> = {
  halal: 'text-green-600',
  'allergy-free': 'text-blue-600',
  vegetarian: 'text-emerald-600',
}

export const TAG_BG_COLORS: Record<MealTag, string> = {
  halal: 'bg-green-50',
  'allergy-free': 'bg-blue-50',
  vegetarian: 'bg-emerald-50',
}

export const SESSION_LABELS: Record<Session, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
}

export const SESSION_COLORS: Record<Session, string> = {
  breakfast: 'bg-amber-50 text-amber-600',
  lunch: 'bg-orange-50 text-orange-600',
  dinner: 'bg-purple-50 text-purple-600',
}

export function getDaysInMonth(year: number, month: number): (string | null)[] {
  const firstDay = new Date(year, month - 1, 1)
  const lastDay = new Date(year, month, 0)
  const days: (string | null)[] = []
  let startDow = firstDay.getDay()
  if (startDow === 0) startDow = 7
  for (let i = 1; i < startDow; i++) days.push(null)
  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push(`${year}-${String(month).padStart(2,'0')}-${String(d).padStart(2,'0')}`)
  }
  return days
}

export function getWeekDates(offset = 0): string[] {
  const today = new Date('2026-03-27')
  const dow = today.getDay()
  const mondayOffset = dow === 0 ? -6 : 1 - dow
  const monday = new Date(today)
  monday.setDate(monday.getDate() + mondayOffset + offset * 7)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(d.getDate() + i)
    return d.toISOString().split('T')[0]
  })
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return `${d.getMonth()+1}月${d.getDate()}日`
}

export function isWeekend(dateStr: string): boolean {
  const d = new Date(dateStr)
  return d.getDay() === 0 || d.getDay() === 6
}

export const SIMULATED_NOW = `${TODAY} ${DEMO_TIME}`

export function isPastDeadline(deadlineStr: string): boolean {
  // deadlineStr is expected to be "YYYY-MM-DD HH:mm"
  return SIMULATED_NOW >= deadlineStr
}

// Helper to calculate absolute deadline from rule
export function calculateAbsoluteDeadline(diningDate: string, mode: 'before' | 'same', days: number, time: string): string {
  const d = new Date(diningDate)
  if (mode === 'before') {
    d.setDate(d.getDate() - days)
  }
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const date = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${date} ${time}`
}