import { Outlet, useNavigate, useLocation } from 'react-router'
import { useAppContext } from '../context/AppContext'
import { AppProvider } from '../context/AppContext'
import {
  BookOpen, CalendarDays, ClipboardList, BarChart2,
  Home, ShoppingBag, Wallet, RefreshCw
} from 'lucide-react'
import { useEffect } from 'react'

const teacherNav = [
  { path: '/teacher/schedule', icon: CalendarDays, label: '排餐' },
  { path: '/teacher/library', icon: BookOpen, label: '餐品库' },
  { path: '/teacher/dashboard', icon: ClipboardList, label: '订单' },
  { path: '/teacher/bills', icon: BarChart2, label: '账务' },
]

const parentNav = [
  { path: '/parent/calendar', icon: Home, label: '订餐' },
]

export function Root() {
  return (
    <AppProvider>
      <RootInner />
    </AppProvider>
  )
}

function RootInner() {
  const { role, setRole } = useAppContext()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (location.pathname === '/') {
      navigate('/parent/calendar', { replace: true })
    }
  }, [location.pathname])

  const handleRoleSwitch = () => {
    const newRole = role === 'teacher' ? 'parent' : 'teacher'
    setRole(newRole)
    if (newRole === 'teacher') navigate('/teacher/schedule')
    else navigate('/parent/calendar')
  }

  const navItems = role === 'teacher' ? teacherNav : parentNav

  const isActive = (path: string) => location.pathname.startsWith(path)

  const getPageTitle = () => {
    const p = location.pathname
    if (p.includes('/teacher/library/edit')) return '编辑餐品'
    if (p.includes('/teacher/library')) return '餐品库'
    if (p.includes('/teacher/schedule/advanced')) return '高级排餐工具'
    if (p.includes('/teacher/schedule')) return '排餐日历'
    if (p.includes('/teacher/dashboard')) return '订单看板'
    if (p.includes('/teacher/bills')) return '账务管理'
    if (p.includes('/parent/calendar')) return '智托侠订餐'
    if (p.includes('/parent/orders')) return '我的订单'
    if (p.includes('/parent/bills')) return '账单'
    return '智托侠'
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-gray-50 relative flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-white border-b border-gray-100 px-4 h-12 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-orange-500 text-lg">🍱</span>
            <span className="text-gray-900" style={{ fontSize: 15, fontWeight: 600 }}>
              {getPageTitle()}
            </span>
          </div>
          <button
            onClick={handleRoleSwitch}
            className="flex items-center gap-1.5 bg-gray-100 rounded-full px-3 py-1 text-gray-600 active:bg-gray-200 transition-colors"
            style={{ fontSize: 12 }}
          >
            <RefreshCw size={12} />
            {role === 'teacher' ? '切换家长端' : '切换教师端'}
          </button>
        </header>

        {/* Content */}
        <main className="flex-1 pb-16 overflow-x-hidden">
          <Outlet />
        </main>

        {/* Bottom Nav */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-gray-100 z-40">
          <div className="flex items-center justify-around h-14 px-2">
            {navItems.map(({ path, icon: Icon, label }) => {
              const active = isActive(path)
              return (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  className="flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-colors"
                >
                  <Icon
                    size={20}
                    className={active ? 'text-orange-500' : 'text-gray-400'}
                  />
                  <span
                    className={active ? 'text-orange-500' : 'text-gray-400'}
                    style={{ fontSize: 11 }}
                  >
                    {label}
                  </span>
                  {active && (
                    <span className="absolute bottom-1 w-1 h-1 rounded-full bg-orange-500 mt-0.5" />
                  )}
                </button>
              )
            })}
          </div>
        </nav>
      </div>
    </div>
  )
}