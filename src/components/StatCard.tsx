
import type { LucideIcon } from 'lucide-react'

type StatCardProps = {
  title: string
  value: string | number
  description: string
  icon: LucideIcon
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h2 className="mt-3 text-3xl font-bold text-gray-900">
            {value}
          </h2>
        </div>

        <div className="rounded-xl bg-green-50 p-3">
          <Icon className="h-6 w-6 text-green-700" />
        </div>
      </div>

      <p className="mt-4 text-xs text-gray-500">
        {description}
      </p>
    </div>
  )
}

export default StatCard