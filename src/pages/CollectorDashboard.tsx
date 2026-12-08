
import { useState } from 'react'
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

const recentOffers = [
  {
    id: 'OF-001',
    wasteType: 'Household waste',
    quantity: '25 kg',
    location: 'Madina, Accra',
    date: 'Dec 8, 2026',
    status: 'pending',
  },
  {
    id: 'OF-002',
    wasteType: 'Plastic waste',
    quantity: '15 kg',
    location: 'East Legon, Accra',
    date: 'Dec 7, 2026',
    status: 'accepted',
  },
  {
    id: 'OF-003',
    wasteType: 'Organic waste',
    quantity: '20 kg',
    location: 'Adenta, Accra',
    date: 'Dec 5, 2026',
    status: 'completed',
  },
]

function CollectorDashboard() {
  const [isAvailable, setIsAvailable] = useState(true)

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
            onClick={() => setIsAvailable(!isAvailable)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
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
            {isAvailable ? 'Available' : 'Unavailable'}
          </button>
        </section>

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
              value="18"
              description="Offers received"
              icon={PackageCheck}
            />

            <StatCard
              title="Pending"
              value="4"
              description="Awaiting your response"
              icon={Clock3}
            />

            <StatCard
              title="Accepted"
              value="3"
              description="Collections to complete"
              icon={Truck}
            />

            <StatCard
              title="Completed"
              value="11"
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
                    Review your current collection offers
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
            {recentOffers.map((offer) => (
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
                      Offer ID: {offer.id} · {offer.quantity}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {offer.location}
                      </span>

                      <span>{offer.date}</span>
                    </div>
                  </div>
                </div>

                <div className="sm:ml-4">
                  <StatusBadge status={offer.status} />
                </div>
              </div>
            ))}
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
