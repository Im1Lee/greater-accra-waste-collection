
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Package,
  Recycle,
} from 'lucide-react'

import DashboardLayout from '../layout/DashboardLayout'
import StatusBadge from '../components/StatusBadge'
import { generateClient } from 'aws-amplify/data'
import type { Schema } from '../../amplify/data/resource'

const client = generateClient<Schema>()
type Offer = Schema['CollectorOffer']['type']

function formatDate(value?: string | null) {
  if (!value) return 'Date not set'
  return new Intl.DateTimeFormat('en-GH', { dateStyle: 'medium' }).format(new Date(value))
}

function CollectorOffers() {
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [acceptingId, setAcceptingId] = useState<string | null>(null)
  const [completingId, setCompletingId] = useState<string | null>(null)
  const [filter, setFilter] = useState('all')

  async function loadOffers() {
    const { data, errors } = await client.models.CollectorOffer.list()
    if (errors?.length) throw new Error(errors.map((item) => item.message).join(' '))
    setOffers(data)
  }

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
        if (active) setLoadError(error instanceof Error ? error.message : 'Could not load collection offers.')
      } finally {
        if (active) setLoading(false)
      }
    }

    void refreshOffers()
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

  async function acceptOffer(id: string) {
    setAcceptingId(id)
    setActionError('')
    try {
      const result = await client.mutations.acceptCollectorOffer({ offerId: id })
      if (result.errors?.length) throw new Error(result.errors.map((item) => item.message).join(' '))
      await loadOffers()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not accept this offer.')
    } finally {
      setAcceptingId(null)
    }
  }

  async function completeOffer(id: string) {
    setCompletingId(id)
    setActionError('')
    try {
      const result = await client.mutations.completeCollection({ offerId: id })
      if (result.errors?.length) throw new Error(result.errors.map((item) => item.message).join(' '))
      await loadOffers()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not mark this collection completed.')
    } finally {
      setCompletingId(null)
    }
  }

  const filteredOffers = offers.filter(
    (offer) => filter === 'all' || (offer.status || 'PENDING').toLowerCase() === filter
  )

  const pendingCount = offers.filter(
    (offer) => offer.status === 'PENDING'
  ).length

  const acceptedCount = offers.filter(
    (offer) => offer.status === 'ACCEPTED'
  ).length

  const completedCount = offers.filter(
    (offer) => offer.status === 'COMPLETED'
  ).length

  const rejectedCount = offers.filter(
    (offer) => offer.status === 'DECLINED' || offer.status === 'EXPIRED'
  ).length

  return (
    <DashboardLayout
      title="Collection Offers"
      subtitle="Review and manage your collection opportunities"
      userName="Collector User"
      role="collector"
    >
      <div className="space-y-6">

        <Link
          to="/dashboard/collector"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-green-700"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Pending Offers</p>
            <p className="mt-2 text-2xl font-bold text-orange-600">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Accepted Offers</p>
            <p className="mt-2 text-2xl font-bold text-green-700">
              {acceptedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Completed Offers</p>
            <p className="mt-2 text-2xl font-bold text-green-700">
              {completedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Closed Offers</p>
            <p className="mt-2 text-2xl font-bold text-red-600">
              {rejectedCount}
            </p>
          </div>
        </div>

        {actionError && (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{actionError}</p>
        )}

        {/* Offers list */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">

          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-gray-900">
                Available Collection Offers
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                New offers refresh automatically every 15 seconds while this page is open.
              </p>
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-600"
            >
              <option value="all">All Offers</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="completed">Completed</option>
              <option value="expired">Expired</option>
            </select>
          </div>

          <div className="divide-y divide-gray-100">
            {loading ? (
              <p className="px-5 py-12 text-center text-sm text-gray-500">Loading matched offers...</p>
            ) : loadError ? (
              <p role="alert" className="px-5 py-12 text-center text-sm text-red-700">{loadError}</p>
            ) : filteredOffers.length > 0 ? (
              filteredOffers.map((offer) => (
                <article key={offer.id} className="p-5 md:p-6">

                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-3">
                      <div className="rounded-xl bg-green-50 p-3 text-green-700">
                        <Recycle size={22} />
                      </div>

                      <div>
                        <h3 className="font-bold text-gray-900">
                          {offer.wasteType}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          Request ID: {offer.requestId}
                        </p>
                      </div>
                    </div>

                    <StatusBadge status={(offer.status || 'PENDING').toLowerCase()} />
                  </div>

                  <p className="mt-4 text-sm leading-6 text-gray-600">
                    Collection request from a household in {offer.suburb}. Pickup address and contact details are shared after acceptance.
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-gray-50 p-4 sm:grid-cols-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Package size={17} className="text-green-700" />
                      {offer.estimatedQuantityKg ?? '—'} kg
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin size={17} className="text-green-700" />
                      {offer.suburb}, Accra
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CalendarDays size={17} className="text-green-700" />
                      {formatDate(offer.proposedDate)}
                    </div>
                  </div>

                  {offer.status === 'PENDING' && (
                    <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        onClick={() => acceptOffer(offer.id)}
                        disabled={acceptingId === offer.id}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-wait disabled:opacity-60"
                      >
                        <CheckCircle2 size={17} />
                        {acceptingId === offer.id ? 'Accepting...' : 'Accept Offer'}
                      </button>
                    </div>
                  )}

                  {offer.status === 'ACCEPTED' && (
                    <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm font-medium text-blue-700">
                        Collection accepted. Mark it completed after pickup is finished.
                      </p>
                      <button
                        type="button"
                        onClick={() => completeOffer(offer.id)}
                        disabled={completingId === offer.id}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-wait disabled:opacity-60"
                      >
                        <CheckCircle2 size={17} />
                        {completingId === offer.id ? 'Updating...' : 'Mark completed'}
                      </button>
                    </div>
                  )}

                  {offer.status === 'COMPLETED' && (
                    <p className="mt-4 text-sm font-medium text-green-700">
                      This collection has been completed.
                    </p>
                  )}

                </article>
              ))
            ) : (
              <div className="px-5 py-12 text-center">
                <Package size={36} className="mx-auto mb-3 text-gray-300" />
                <h3 className="font-semibold text-gray-800">
                  {offers.length ? 'No offers match this filter' : 'No matched offers yet'}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {offers.length
                    ? 'Choose another status to view your offers.'
                    : 'Offers appear when a household request matches your service area, waste types, capacity, availability, and verification status.'}
                </p>
              </div>
            )}
          </div>
        </section>

        <div className="rounded-2xl border border-green-100 bg-green-50 p-5">
          <h3 className="font-semibold text-green-900">
            Respond promptly to offers
          </h3>
          <p className="mt-1 text-sm leading-6 text-green-800">
            Accept offers that match your service areas, waste handling
            capacity and availability.
          </p>
        </div>

      </div>
    </DashboardLayout>
  )
}

export default CollectorOffers
