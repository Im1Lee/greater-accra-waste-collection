
import { Menu, Bell, UserRound, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { signOut } from 'aws-amplify/auth'

type HeaderProps = {
  title: string
  subtitle?: string
  userName?: string
  role: 'household' | 'collector' | 'admin'
  onMenuClick: () => void
}

function Header({
  title,
  subtitle,
  userName = 'User',
  role,
  onMenuClick,
}: HeaderProps) {
  const navigate = useNavigate()

  async function switchAccount() {
    try {
      await signOut()
    } catch {
      // Continue to sign-in if the current session has already expired.
    }
    navigate('/', { replace: true })
  }

  return (
    <header className="flex min-h-20 items-center justify-between gap-4 border-b border-gray-100 bg-white px-4 py-4 sm:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={24} />
        </button>

        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            {title}
          </h1>

          {subtitle && (
            <p className="mt-1 text-sm text-gray-500">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <button
          type="button"
          onClick={switchAccount}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:border-green-300 hover:text-green-700"
          title="Sign out and return to the account options"
          aria-label="Sign out and return to the account options"
        >
          <LogOut size={17} />
          <span className="hidden sm:inline">Sign out</span>
        </button>

        <button
          className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={21} />
        </button>

        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-gray-800">
            {userName}
          </p>

          <p className="text-xs capitalize text-gray-500">
            {role} account
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-700">
          <UserRound size={21} />
        </div>
      </div>
    </header>
  )
}

export default Header
