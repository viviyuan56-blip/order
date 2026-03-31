import React, { createContext, useContext, useState } from 'react'
import {
  Meal, ScheduleItem, Order, Student, Class,
  initialMeals, initialSchedule, initialOrders, students, classes
} from '../data/mockData'

type Role = 'teacher' | 'parent'

interface AppContextType {
  role: Role
  setRole: (role: Role) => void
  meals: Meal[]
  addMeal: (meal: Meal) => void
  updateMeal: (meal: Meal) => void
  deleteMeal: (id: string) => void
  schedule: ScheduleItem[]
  addScheduleItem: (item: ScheduleItem) => void
  updateScheduleItem: (item: ScheduleItem) => void
  publishSchedule: (ids: string[]) => void
  unpublishSchedule: (ids: string[]) => void
  orders: Order[]
  addOrder: (order: Order) => void
  addOrders: (orders: Order[]) => void
  cancelOrder: (id: string) => void
  students: Student[]
  classes: Class[]
  getMealById: (id: string) => Meal | undefined
  getScheduleItem: (date: string, session: string) => ScheduleItem | undefined
  getOrdersForStudent: (studentId: string, date: string, session: string) => Order[]
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role>('parent')
  const [meals, setMeals] = useState<Meal[]>(initialMeals)
  const [schedule, setSchedule] = useState<ScheduleItem[]>(initialSchedule)
  const [orders, setOrders] = useState<Order[]>(initialOrders)

  const addMeal = (meal: Meal) => setMeals(prev => [...prev, meal])
  const updateMeal = (meal: Meal) => setMeals(prev => prev.map(m => m.id === meal.id ? meal : m))
  const deleteMeal = (id: string) => setMeals(prev => prev.filter(m => m.id !== id))

  const addScheduleItem = (item: ScheduleItem) => setSchedule(prev => [...prev, item])
  const updateScheduleItem = (item: ScheduleItem) =>
    setSchedule(prev => prev.map(s => s.id === item.id ? item : s))
  const publishSchedule = (ids: string[]) =>
    setSchedule(prev => prev.map(s => ids.includes(s.id) ? { ...s, status: 'published' } : s))
  const unpublishSchedule = (ids: string[]) =>
    setSchedule(prev => prev.map(s => ids.includes(s.id) ? { ...s, status: 'unpublished' } : s))

  const addOrder = (order: Order) => setOrders(prev => [...prev, order])
  const addOrders = (newOrders: Order[]) => setOrders(prev => [...prev, ...newOrders])
  const cancelOrder = (id: string) =>
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'cancelled' } : o))

  const getMealById = (id: string) => meals.find(m => m.id === id)
  const getScheduleItem = (date: string, session: string) =>
    schedule.find(s => s.date === date && s.session === session)
  const getOrdersForStudent = (studentId: string, date: string, session: string) =>
    orders.filter(o => o.studentId === studentId && o.date === date && o.session === session && o.status !== 'cancelled')

  return (
    <AppContext.Provider value={{
      role, setRole,
      meals, addMeal, updateMeal, deleteMeal,
      schedule, addScheduleItem, updateScheduleItem, publishSchedule, unpublishSchedule,
      orders, addOrder, addOrders, cancelOrder,
      students, classes,
      getMealById, getScheduleItem, getOrdersForStudent,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppContext must be used within AppProvider')
  return ctx
}
