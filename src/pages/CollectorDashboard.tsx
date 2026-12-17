
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  MapPin,
  PackageCheck,
  Recycle,
  ToggleLeft,
  ToggleRight,
  Truck,
} from 'lucide-react'

import DashboardLayout from '../layout/DashboardLayout'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import { getCurrentUser } from 'aws-amplify/auth'
import { generateClient } from 'aws-amplify/data'
import type { Schema } from '../../amplify/data/resource'

const client = generateClient<Schema>()
type Offer = Schema['CollectorOffer']['type']

function formatDate(value?: string | null) {
  if (!value) return 'Date not set'
  return new Intl.DateTimeFormat('en-GH', { dateStyle: 'medium' }).format(new Date(value))
}

function CollectorDashboard() {
  const [offers, setOffers] = useState<Offer[]>([])
  const [isAvailable, setIsAvailable] = useState(false)
  const [collectorId, setCollectorId] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [availabilityError, setAvailabilityError] = useState('')
  const [savingAvailability, setSavingAvailability] = useState(false)

  useEffect(() => {
    let active = true
    const refreshOffers = async () => {
      try {
        const { data, errors } = await client.models.CollectorOffer.list()
        if (errors?.length) throw new Error(errors.map((item) => item.message).join(' '))
        if (active) {
          setOffers(data)
          setLoadError('')
        }
      } catch (error) {
        if (active) setLoadError(error instanceof Error ? error.message : 'Could not refresh collection offers.')
      } finally {
        if (active) setLoading(false)
      }
    }

    const loadCollector = async () => {
      try {
        const user = await getCurrentUser()
        if (!active) return
        setCollectorId(user.userId)
        const { data: profile, errors } = await client.models.CollectorProfile.get({ id: user.userId })
        if (errors?.length) throw new Error(errors.map((item) => item.message).join(' '))
        if (active) setIsAvailable(profile?.isAvailable ?? false)
        await refreshOffers()
      } catch (error) {
        if (active) {
          setLoadError(error instanceof Error ? error.message : 'Could not load collector data.')
          setLoading(false)
        }
      }
    }

    void loadCollector()
    const interval = window.setInterval(() => { void refreshOffers() }, 15_000)
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') void refreshOffers()
    }
    window.addEventListener('focus', refreshWhenVisible)
    document.addEventListener('visibilitychange', refreshWhenVisible)

    return () => {
      active = false
      window.clearInterval(interval)
      window.removeEventListener('focus', refreshWhenVisible)
      document.removeEventListener('visibilitychange', refreshWhenVisible)
    }
  }, [])

  const pendingCount = offers.filter((offer) => offer.status === 'PENDING').length
  const acceptedCount = offers.filter((offer) => offer.status === 'ACCEPTED').length
  const closedCount = offers.filter((offer) => offer.status === 'EXPIRED' || offer.status === 'DECLINED').length
  const recentOffers = [...offers]
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, 3)

  async function toggleAvailability() {
    if (!collectorId) return
    const nextValue = !isAvailable
    setSavingAvailability(true)
    setAvailabilityError('')
    try {
      const { errors } = await client.models.CollectorProfile.update({
        id: collectorId,
        isAvailable: nextValue,
      })
      if (errors?.length) throw new Error(errors.map((item) => item.message).join(' '))
      setIsAvailable(nextValue)
    } catch (error) {
      setAvailabilityError(error instanceof Error ? error.message : 'Could not update availability.')
    } finally {
      setSavingAvailability(false)
    }
  }

  return (
    <DashboardLayout
      title="Collector Dashboard"
      subtitle="Manage your collection opportunities and activities"
      userName="Collector User"
      role="collector"
    >
      <div className="space-y-8">

        {/* Welcome banner */}
        <section className="flex flex-col justify-between gap-5 rounded-2xl bg-green-700 p-6 text-white md:flex-row md:items-center md:p-8">
          <div>
            <p className="mb-2 text-sm font-medium text-green-100">
              Welcome, Collector!
            </p>

            <h2 className="text-2xl font-bold md:text-3xl">
              Make a difference in your community.
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-green-100">
              Find collection opportunities, manage your offers and
              contribute to a cleaner Greater Accra.
            </p>
          </div>

          <Link
            to="/dashboard/collector/offers"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-green-800 hover:bg-green-50"
          >
            View Available Offers
            <ArrowRight size={18} />
          </Link>
        </section>

        {/* Availability */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-gray-900">
              Collector Availability
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Control whether you are available for new collection offers.
            </p>
          </div>

          <button
            type="button"
            onClick={toggleAvailability}
            disabled={savingAvailability || loading}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:opacity-60 ${
              isAvailable
                ? 'bg-green-50 text-green-700'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {isAvailable ? (
              <ToggleRight size={22} />
            ) : (
              <ToggleLeft size={22} />
            )}
            {savingAvailability ? 'Saving...' : isAvailable ? 'Available' : 'Unavailable'}
          </button>
        </section>
        {(availabilityError || loadError) && (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{availabilityError || loadError}</p>
        )}

        {/* Statistics */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-gray-900">
              Collection Overview
            </h2>
            <p className="text-sm text-gray-500">
              A summary of your collection activities
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Offers"
              value={loading ? '…' : String(offers.length)}
              description="Offers received"
              icon={PackageCheck}
            />

            <StatCard
              title="Pending"
              value={loading ? '…' : String(pendingCount)}
              description="Awaiting your response"
              icon={Clock3}
            />

            <StatCard
              title="Accepted"
              value={loading ? '…' : String(acceptedCount)}
              description="Collections to complete"
              icon={Truck}
            />

            <StatCard
              title="Closed"
              value={loading ? '…' : String(closedCount)}
              description="Offers no longer active"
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
              to="/dashboard/collector/offers"
              className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-green-300 hover:shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-green-50 p-3 text-green-700">
                  <Recycle size={23} />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    Browse Offers
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Find available collection opportunities
                  </p>
                </div>
              </div>

              <ArrowUpRight
                size={20}
                className="text-gray-400 group-hover:text-green-700"
              />
            </Link>

            <Link
              to="/dashboard/collector/offers"
              className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-green-300 hover:shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <Truck size={23} />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    Manage Collections
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Review your current collection offers. New offers appear automatically.
                  </p>
                </div>
              </div>

              <ArrowUpRight
                size={20}
                className="text-gray-400 group-hover:text-green-700"
              />
            </Link>
          </div>
        </section>

        {/* Recent offers */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 p-5">
            <div>
              <h2 className="font-bold text-gray-900">
                Recent Collection Offers
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your latest collection opportunities
              </p>
            </div>

            <Link
              to="/dashboard/collector/offers"
              className="inline-flex items-center gap-1 text-sm font-semibold text-green-700 hover:text-green-800"
            >
              View all
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="divide-y divide-gray-100">
            {loading ? (
              <p className="p-5 text-sm text-gray-500">Loading your offers...</p>
            ) : recentOffers.length ? recentOffers.map((offer) => (
              <div
                key={offer.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-green-50 p-3 text-green-700">
                    <Recycle size={20} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {offer.wasteType}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Request ID: {offer.requestId} · {offer.estimatedQuantityKg ?? '—'} kg
                    </p>

                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {offer.suburb}, Accra
                      </span>

                      <span>{formatDate(offer.proposedDate)}</span>
                    </div>
                  </div>
                </div>

                <div className="sm:ml-4">
                  <StatusBadge status={(offer.status || 'PENDING').toLowerCase()} />
                </div>
              </div>
            )) : (
              <p className="p-5 text-sm text-gray-500">No matched offers yet. Offers appear after an eligible household request is matched.</p>
            )}
          </div>
        </section>

        {/* Reminder */}
        <section className="rounded-2xl border border-green-100 bg-green-50 p-5">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-white p-3 text-green-700">
              <Recycle size={22} />
            </div>

            <div>
              <h3 className="font-semibold text-green-900">
                Every pickup counts!
              </h3>
              <p className="mt-1 text-sm leading-6 text-green-800">
                Keep your availability updated and respond to collection
                offers promptly to serve more households.
              </p>
            </div>
          </div>
        </section>

      </div>
    </DashboardLayout>
  )
}

export default CollectorDashboard
