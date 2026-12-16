
import { useState, type ReactNode } from 'react'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'

type DashboardLayoutProps = {
  children: ReactNode
  title: string
  subtitle?: string
  userName?: string
  role: 'household' | 'collector' | 'admin'
}

function DashboardLayout({
  children,
  title,
  subtitle,
  userName,
  role,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar
        role={role}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-72">
        <Header
          title={title}
          subtitle={subtitle}
          userName={userName}
          role={role}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="p-4 sm:p-8">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
