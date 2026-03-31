import { createBrowserRouter } from 'react-router'
import { Root } from './components/Layout'
import { MealLibrary } from './components/teacher/MealLibrary'
import { MealLibraryEdit } from './components/teacher/MealLibraryEdit'
import { ScheduleCalendar } from './components/teacher/ScheduleCalendar'

import { OrderDashboard } from './components/teacher/OrderDashboard'
import { BillManagement } from './components/teacher/BillManagement'
import { CalendarHome } from './components/parent/CalendarHome'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { path: 'teacher/library', Component: MealLibrary },
      { path: 'teacher/library/edit', Component: MealLibraryEdit },
      { path: 'teacher/schedule', Component: ScheduleCalendar },

      { path: 'teacher/dashboard', Component: OrderDashboard },
      { path: 'teacher/bills', Component: BillManagement },
      { path: 'parent/calendar', Component: CalendarHome },
    ],
  },
])
