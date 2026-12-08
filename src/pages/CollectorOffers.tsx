
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Package,
  Recycle,
  XCircle,
} from 'lucide-react'

import DashboardLayout from '../layout/DashboardLayout'
import StatusBadge from '../components/StatusBadge'

type Offer = {
  id: string
  wasteType: string
  quantity: string
  location: string
  date: string
  description: string
  status: 'pending' | 'accepted' | 'rejected'
}

const initialOffers: Offer[] = [
  {
    id: 'OF-001',
    wasteType: 'Household waste',
    quantity: '25 kg',
    location: 'Madina, Accra',
    date: 'Dec 10, 2026',
    description: 'General household waste ready for collection.',
    status: 'pending',
  },
  {
    id: 'OF-002',
    wasteType: 'Plastic waste',
    quantity: '15 kg',
    location: 'East Legon, Accra',
    date: 'Dec 11, 2026',
    description: 'Bottles and other recyclable plastic materials.',
    status: 'pending',
  },
  {
    id: 'OF-003',
    wasteType: 'Organic waste',
    quantity: '20 kg',
    location: 'Adenta, Accra',
    date: 'Dec 8, 2026',
    description: 'Food scraps and other biodegradable waste.',
    status: 'accepted',
  },
  {
    id: 'OF-004',
    wasteType: 'Paper and cardboard',
    quantity: '12 kg',
    location: 'Tema, Accra',
    date: 'Dec 12, 2026',
    description: 'Paper packaging and cardboard materials.',
    status: 'pending',
  },
]

function CollectorOffers() {
  const [offers, setOffers] = useState<Offer[]>(initialOffers)
  const [filter, setFilter] = useState('all')

  const handleOfferAction = (
    id: string,
    status: 'accepted' | 'rejected'
  ) => {
    setOffers((previousOffers) =>
      previousOffers.map((offer) =>
        offer.id === id ? { ...offer, status } : offer
      )
    )
  }

  const filteredOffers = offers.filter(
    (offer) => filter === 'all' || offer.status === filter
  )

  const pendingCount = offers.filter(
    (offer) => offer.status === 'pending'
  ).length

  const acceptedCount = offers.filter(
    (offer) => offer.status === 'accepted'
  ).length

  const rejectedCount = offers.filter(
    (offer) => offer.status === 'rejected'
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
            <p className="text-sm text-gray-500">Declined Offers</p>
            <p className="mt-2 text-2xl font-bold text-red-600">
              {rejectedCount}
            </p>
          </div>
        </div>

        {/* Offers list */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">

          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-gray-900">
                Available Collection Offers
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Review the details before accepting an offer.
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
              <option value="rejected">Declined</option>
            </select>
          </div>

          <div className="divide-y divide-gray-100">
            {filteredOffers.length > 0 ? (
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
                          Offer ID: {offer.id}
                        </p>
                      </div>
                    </div>

                    <StatusBadge status={offer.status} />
                  </div>

                  <p className="mt-4 text-sm leading-6 text-gray-600">
                    {offer.description}
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-gray-50 p-4 sm:grid-cols-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Package size={17} className="text-green-700" />
                      {offer.quantity}
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin size={17} className="text-green-700" />
                      {offer.location}
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CalendarDays size={17} className="text-green-700" />
                      {offer.date}
                    </div>
                  </div>

                  {offer.status === 'pending' && (
                    <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          handleOfferAction(offer.id, 'rejected')
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        <XCircle size={17} />
                        Decline Offer
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleOfferAction(offer.id, 'accepted')
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
                      >
                        <CheckCircle2 size={17} />
                        Accept Offer
                      </button>
                    </div>
                  )}

                  {offer.status === 'accepted' && (
                    <p className="mt-4 text-sm font-medium text-green-700">
                      You have accepted this collection offer.
                    </p>
                  )}

                  {offer.status === 'rejected' && (
                    <p className="mt-4 text-sm font-medium text-red-600">
                      You declined this collection offer.
                    </p>
                  )}

                </article>
              ))
            ) : (
              <div className="px-5 py-12 text-center">
                <Package size={36} className="mx-auto mb-3 text-gray-300" />
                <h3 className="font-semibold text-gray-800">
                  No offers found
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  There are no offers under this status.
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
