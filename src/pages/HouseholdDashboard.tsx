
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  PackageCheck,
  Plus,
  Recycle,
  Truck,
} from 'lucide-react'

import DashboardLayout from '../layout/DashboardLayout'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import { generateClient } from 'aws-amplify/data'
import type { Schema } from '../../amplify/data/resource'

const client = generateClient<Schema>()

function formatDate(value?: string | null) {
  if (!value) return 'Date not set'
  return new Intl.DateTimeFormat('en-GH', { dateStyle: 'medium' }).format(new Date(value))
}

function HouseholdDashboard() {
  const [requests, setRequests] = useState<Schema['CollectionRequest']['type'][]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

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

  const pendingCount = requests.filter((request) => (request.status || 'PENDING') === 'PENDING').length
  const acceptedCount = requests.filter((request) => ['ACCEPTED', 'IN_PROGRESS'].includes(request.status || '')).length
  const completedCount = requests.filter((request) => request.status === 'COMPLETED').length
  const recentRequests = [...requests]
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, 3)

  return (
    <DashboardLayout
      title="Household Dashboard"
      subtitle="Manage your waste collection activities"
      userName="Household User"
      role="household"
    >
      <div className="space-y-8">

        {/* Welcome section */}
        <section className="flex flex-col justify-between gap-5 rounded-2xl bg-green-700 p-6 text-white md:flex-row md:items-center md:p-8">
          <div>
            <p className="mb-2 text-sm font-medium text-green-100">
              Welcome back!
            </p>

            <h2 className="text-2xl font-bold md:text-3xl">
              A cleaner environment starts with you.
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-green-100">
              Book a waste collection, track your requests and connect
              with reliable waste collectors in your area.
            </p>
          </div>

          <Link
            to="/dashboard/household/new-request"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-green-800 transition hover:bg-green-50"
          >
            <Plus size={18} />
            Book a Collection
          </Link>
        </section>

        {/* Statistics */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-gray-900">
              Your Activity
            </h2>
            <p className="text-sm text-gray-500">
              An overview of your collection requests
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Requests"
              value={loading ? '…' : String(requests.length)}
              description="All collection requests"
              icon={Recycle}
            />

            <StatCard
              title="Pending"
              value={loading ? '…' : String(pendingCount)}
              description="Awaiting collector response"
              icon={Clock3}
            />

            <StatCard
              title="Accepted"
              value={loading ? '…' : String(acceptedCount)}
              description="Collectors assigned"
              icon={Truck}
            />

            <StatCard
              title="Completed"
              value={loading ? '…' : String(completedCount)}
              description="Successfully collected"
              icon={CheckCircle2}
            />
          </div>
        </section>

        {/* Quick actions */}
        <section>
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Quick Actions
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Link
              to="/dashboard/household/new-request"
              className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-green-300 hover:shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-green-50 p-3 text-green-700">
                  <Plus size={23} />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    Request Collection
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Schedule a new waste pickup
                  </p>
                </div>
              </div>

              <ArrowUpRight
                size={20}
                className="text-gray-400 transition group-hover:text-green-700"
              />
            </Link>

            <Link
              to="/dashboard/household/requests"
              className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-green-300 hover:shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <PackageCheck size={23} />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    Track Requests
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Check your collection progress
                  </p>
                </div>
              </div>

              <ArrowUpRight
                size={20}
                className="text-gray-400 transition group-hover:text-green-700"
              />
            </Link>
          </div>
        </section>

        {/* Recent requests */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 p-5">
            <div>
              <h2 className="font-bold text-gray-900">
                Recent Collection Requests
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your latest waste collection activity
              </p>
            </div>

            <Link
              to="/dashboard/household/requests"
              className="inline-flex items-center gap-1 text-sm font-semibold text-green-700 hover:text-green-800"
            >
              View all
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="divide-y divide-gray-100">
            {loading ? (
              <p className="p-5 text-sm text-gray-500">Loading your requests...</p>
            ) : loadError ? (
              <p role="alert" className="p-5 text-sm text-red-700">{loadError}</p>
            ) : recentRequests.length ? recentRequests.map((request) => (
              <div
                key={request.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-green-50 p-3 text-green-700">
                    <Recycle size={20} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {request.wasteType}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Request ID: {request.id} · {request.quantityKg ?? '—'} kg
                    </p>

                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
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

                <div className="sm:ml-4">
                  <StatusBadge status={(request.status || 'PENDING').toLowerCase()} />
                </div>
              </div>
            )) : (
              <p className="p-5 text-sm text-gray-500">You have not submitted any requests yet.</p>
            )}
          </div>
        </section>

        {/* Environmental message */}
        <section className="rounded-2xl border border-green-100 bg-green-50 p-5">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-white p-3 text-green-700">
              <Recycle size={22} />
            </div>

            <div>
              <h3 className="font-semibold text-green-900">
                Every collection makes a difference
              </h3>
              <p className="mt-1 text-sm leading-6 text-green-800">
                Responsible waste disposal helps build cleaner communities
                and a healthier Greater Accra.
              </p>
            </div>
          </div>
        </section>

      </div>
    </DashboardLayout>
  )
}

export default HouseholdDashboard
