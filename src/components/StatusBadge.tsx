
type StatusBadgeProps = {
  status: string
}

function StatusBadge({ status }: StatusBadgeProps) {
  const normalizedStatus = status.toLowerCase()

  const statusStyles: Record<string, string> = {
    pending: 'bg-yellow-50 text-yellow-700',
    accepted: 'bg-blue-50 text-blue-700',
    matched: 'bg-indigo-50 text-indigo-700',
    completed: 'bg-green-50 text-green-700',
    cancelled: 'bg-red-50 text-red-700',
    verified: 'bg-green-50 text-green-700',
    rejected: 'bg-red-50 text-red-700',
    available: 'bg-green-50 text-green-700',
    unavailable: 'bg-gray-100 text-gray-600',
  }

  const style =
    statusStyles[normalizedStatus] ||
    'bg-gray-100 text-gray-600'

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${style}`}
    >
      {status.replace(/_/g, ' ')}
    </span>
  )
}

export default StatusBadge