
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Plus,
  Recycle,
  Search,
} from 'lucide-react'

import DashboardLayout from '../layout/DashboardLayout'
import StatusBadge from '../components/StatusBadge'
import { generateClient } from 'aws-amplify/data'
import type { Schema } from '../../amplify/data/resource'

const client = generateClient<Schema>()

function formatDate(value?: string | null) {
  if (!value) return 'Date not set'
  return new Intl.DateTimeFormat('en-GH', { dateStyle: 'medium' }).format(new Date(value))
}

function HouseholdRequests() {
  const [requests, setRequests] = useState<Schema['CollectionRequest']['type'][]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    let active = true

    client.models.CollectionRequest.list()
      .then(({ data, errors }) => {
        if (!active) return
        if (errors?.length) {
          setLoadError(errors.map((item) => item.message).join(' '))
          return
        }
        setRequests(data)
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Could not load your requests.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [])

  const filteredRequests = requests.filter((request) => {
    const status = (request.status || 'PENDING').toLowerCase()
    const location = `${request.suburb}, Accra`
    const matchesSearch =
      request.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.wasteType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      location.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesFilter =
      filter === 'all' || status === filter

    return matchesSearch && matchesFilter
  })

  return (
    <DashboardLayout
      title="My Collection Requests"
      subtitle="View and track your waste collection requests"
      userName="Household User"
      role="household"
    >
      <div className="space-y-6">

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <Link
            to="/dashboard/household"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-green-700"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <Link
            to="/dashboard/household/new-request"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
          >
            <Plus size={18} />
            New Request
          </Link>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Total Requests', value: requests.length },
            {
              label: 'Pending',
              value: requests.filter((r) => (r.status || 'PENDING') === 'PENDING').length,
            },
            {
              label: 'In Progress',
              value: requests.filter((r) => ['MATCHED', 'ACCEPTED', 'IN_PROGRESS'].includes(r.status || '')).length,
            },
            {
              label: 'Completed',
              value: requests.filter((r) => r.status === 'COMPLETED').length,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-gray-200 bg-white p-5"
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Request list */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 p-5">
            <h2 className="font-bold text-gray-900">
              All Collection Requests
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Search and filter your collection history.
            </p>

            <div className="mt-5 flex flex-col gap-3 md:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search by request ID, waste type or location..."
                  className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-green-600"
                />
              </div>

              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-600"
              >
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="in_progress">In progress</option>
                <option value="matched">Matched</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-gray-100">
            {loading ? (
              <p className="px-5 py-12 text-center text-sm text-gray-500">Loading your requests...</p>
            ) : loadError ? (
              <p role="alert" className="px-5 py-12 text-center text-sm text-red-700">{loadError}</p>
            ) : filteredRequests.length > 0 ? (
              filteredRequests.map((request) => (
                <div
                  key={request.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-green-50 p-3 text-green-700">
                      <Recycle size={21} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {request.wasteType}
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        Request ID: {request.id} · {request.quantityKg ?? '—'} kg
                      </p>

                      <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <CalendarDays size={14} />
                          {formatDate(request.preferredDate)}
                        </span>

                        <span className="flex items-center gap-1">
                          <MapPin size={14} />
                          {request.suburb}, Accra
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <StatusBadge status={(request.status || 'PENDING').toLowerCase()} />
                  </div>
                </div>
              ))
            ) : (
              <div className="px-5 py-12 text-center">
                <Recycle
                  size={35}
                  className="mx-auto mb-3 text-gray-300"
                />
                <h3 className="font-semibold text-gray-800">
                  {requests.length ? 'No matching requests' : 'No requests yet'}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {requests.length ? 'Try another search term or status filter.' : 'Requests you submit will appear here.'}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  )
}

export default HouseholdRequests
