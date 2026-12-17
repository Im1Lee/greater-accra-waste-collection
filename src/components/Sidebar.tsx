
import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  Truck,
  UserRound,
  Leaf,
  X,
  ShieldCheck,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

type SidebarProps = {
  role: 'household' | 'collector' | 'admin'
  isOpen: boolean
  onClose: () => void
}

function Sidebar({ role, isOpen, onClose }: SidebarProps) {
  const householdLinks = [
    {
      name: 'Dashboard',
      path: '/dashboard/household',
      icon: LayoutDashboard,
    },
    {
      name: 'New Request',
      path: '/dashboard/household/new-request',
      icon: PlusCircle,
    },
    {
      name: 'My Requests',
      path: '/dashboard/household/requests',
      icon: ClipboardList,
    },
    {
      name: 'Profile',
      path: '/dashboard/profile',
      icon: UserRound,
    },
  ]

  const collectorLinks = [
    {
      name: 'Dashboard',
      path: '/dashboard/collector',
      icon: LayoutDashboard,
    },
    {
      name: 'Available Offers',
      path: '/dashboard/collector/offers',
      icon: Truck,
    },
    {
      name: 'Profile',
      path: '/dashboard/collector/profile',
      icon: UserRound,
    },
  ]

  const adminLinks = [
    {
      name: 'Admin Dashboard',
      path: '/dashboard/admin',
      icon: ShieldCheck,
    },
  ]

  const links =
    role === 'household' ? householdLinks : role === 'collector' ? collectorLinks : adminLinks

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-gray-100 bg-white transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-gray-100 px-6">
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-green-100 p-2">
              <Leaf className="h-6 w-6 text-green-700" />
            </div>

            <span className="text-xl font-extrabold text-green-800">
              WasteConnect
            </span>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-5 py-6">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Main Menu
          </p>

          <nav className="space-y-2">
            {links.map((link) => {
              const Icon = link.icon

              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-green-50 text-green-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-green-700'
                    }`
                  }
                >
                  <Icon size={20} />
                  {link.name}
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div className="mt-auto p-5">
          <div className="rounded-2xl bg-green-50 p-4">
            <Leaf className="mb-2 h-6 w-6 text-green-700" />

            <p className="text-sm font-bold text-green-900">
              A Cleaner Accra Starts With You
            </p>

            <p className="mt-1 text-xs leading-5 text-green-700">
              Together, we can build cleaner and healthier communities.
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
