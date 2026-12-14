import { useCallback, useMemo, useState } from 'react'
import {
  CalendarDays,
  ChartColumnBig,
  ClipboardList,
  FilePlus2,
  LayoutDashboard,
  ListChecks,
  PartyPopper,
  UserRound,
} from 'lucide-react'
import AppShell from './components/AppShell'
import { useLeaves } from './hooks/useLeaves'
import { buildActivity } from './utils/leave'
import EmployeeDashboard from './pages/EmployeeDashboard'
import ApplyLeave from './pages/ApplyLeave'
import MyLeaves from './pages/MyLeaves'
import AdminDashboard from './pages/AdminDashboard'
import ManageRequests from './pages/ManageRequests'
import LeaveCalendar from './pages/LeaveCalendar'
import LeaveAnalytics from './pages/LeaveAnalytics'
import Holidays from './pages/Holidays'
import MyProfile from './pages/MyProfile'

const NAV = {
  employee: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'apply', label: 'Apply for Leave', icon: FilePlus2 },
    { id: 'my-leaves', label: 'My Leaves', icon: ClipboardList },
    { id: 'calendar', label: 'Leave Calendar', icon: CalendarDays },
    { id: 'analytics', label: 'Leave Analytics', icon: ChartColumnBig },
    { id: 'holidays', label: 'Holidays', icon: PartyPopper },
    { id: 'profile', label: 'My Profile', icon: UserRound },
  ],
  admin: [
    { id: 'admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'manage', label: 'Manage Leave Requests', icon: ListChecks },
    { id: 'admin-calendar', label: 'Leave Calendar', icon: CalendarDays },
    { id: 'admin-holidays', label: 'Holidays', icon: PartyPopper },
  ],
}

const DEFAULT_PAGE = { employee: 'dashboard', admin: 'admin-dashboard' }

const NOTIFICATION_LIMIT = 15

const DEMO_PROFILE = {
  name: 'Aarav Mehta',
  title: 'Senior Product Designer',
  id: 'EMP-1042',
  department: 'Design',
  manager: 'Priya Nair',
  email: 'aarav.mehta@frigga.demo',
}

export default function App() {
  const [role, setRole] = useState('employee')
  const [page, setPage] = useState(DEFAULT_PAGE.employee)
  const [profile, setProfile] = useState(DEMO_PROFILE)
  const [readIds, setReadIds] = useState(() => new Set())
  const leaveData = useLeaves()

  const myLeaves = useMemo(() => {
    const name = profile.name.trim().toLowerCase()
    return leaveData.leaves.filter((l) => l.employeeName.trim().toLowerCase() === name)
  }, [leaveData.leaves, profile.name])

  const notificationItems = useMemo(
    () => buildActivity(role === 'admin' ? leaveData.leaves : myLeaves).slice(0, NOTIFICATION_LIMIT),
    [role, leaveData.leaves, myLeaves],
  )

  const markRead = useCallback((id) => setReadIds((prev) => new Set(prev).add(id)), [])
  const markAllRead = useCallback(
    () => setReadIds((prev) => new Set([...prev, ...notificationItems.map((n) => n.id)])),
    [notificationItems],
  )

  const switchRole = () => {
    const next = role === 'employee' ? 'admin' : 'employee'
    setRole(next)
    setPage(DEFAULT_PAGE[next])
    window.scrollTo({ top: 0 })
  }

  const navigate = (id) => {
    setPage(id)
    window.scrollTo({ top: 0 })
  }

  const rename = (name) => setProfile((p) => ({ ...p, name }))
  const employeeProps = { ...leaveData, myLeaves, profile, onNavigate: navigate }

  const pages = {
    dashboard: <EmployeeDashboard {...employeeProps} onRename={rename} />,
    apply: <ApplyLeave profile={profile} onSubmitted={leaveData.refresh} onNavigate={navigate} />,
    'my-leaves': <MyLeaves {...employeeProps} />,
    calendar: <LeaveCalendar {...leaveData} leaves={myLeaves} />,
    analytics: <LeaveAnalytics {...leaveData} leaves={myLeaves} subject={profile.name} />,
    holidays: <Holidays />,
    profile: <MyProfile key={profile.name} profile={profile} myLeaves={myLeaves} onRename={rename} />,
    'admin-dashboard': <AdminDashboard {...leaveData} onNavigate={navigate} />,
    manage: <ManageRequests {...leaveData} />,
    'admin-calendar': <LeaveCalendar {...leaveData} admin />,
    'admin-holidays': <Holidays admin />,
  }

  return (
    <AppShell
      role={role}
      items={NAV[role]}
      active={page}
      onNavigate={navigate}
      onSwitchRole={switchRole}
      notifications={{
        notifications: notificationItems,
        readIds,
        perspective: role,
        onRead: markRead,
        onReadAll: markAllRead,
      }}
    >
      {pages[page]}
    </AppShell>
  )
}
