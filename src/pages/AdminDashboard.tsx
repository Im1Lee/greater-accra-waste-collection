import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, CheckCircle2, Clock3, MapPin, Phone, ShieldCheck, XCircle } from 'lucide-react'

import { fetchAuthSession } from 'aws-amplify/auth'
import { generateClient } from 'aws-amplify/data'
import type { Schema } from '../../amplify/data/resource'
import DashboardLayout from '../layout/DashboardLayout'
import StatusBadge from '../components/StatusBadge'

const client = generateClient<Schema>()
type Collector = Schema['CollectorProfile']['type']
type ReviewStatus = 'VERIFIED' | 'REJECTED'

function AdminDashboard() {
  const [collectors, setCollectors] = useState<Collector[]>([])
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function loadReviewQueue() {
      const session = await fetchAuthSession()
      const groups = session.tokens?.accessToken.payload['cognito:groups']
      if (!Array.isArray(groups) || !groups.includes('ADMINS')) {
        if (active) {
          setIsAdmin(false)
          setLoading(false)
        }
        return
      }

      const { data, errors } = await client.models.CollectorProfile.list()
      if (errors?.length) throw new Error(errors.map((item) => item.message).join(' '))
      if (active) {
        setIsAdmin(true)
        setCollectors(data)
      }
    }

    loadReviewQueue()
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Could not load collector profiles.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [])

  const pendingCount = collectors.filter((collector) => (collector.verificationStatus || 'PENDING') === 'PENDING').length
  const visibleCollectors = useMemo(
    () => [...collectors].sort((a, b) => (a.businessName || a.collectorName || '').localeCompare(b.businessName || b.collectorName || '')),
    [collectors],
  )

  async function reviewCollector(collectorId: string, status: ReviewStatus) {
    setUpdatingId(collectorId)
    setActionError('')
    try {
      const { data, errors } = await client.mutations.setCollectorVerification({ collectorId, status })
      if (errors?.length) throw new Error(errors.map((item) => item.message).join(' '))
      if (!data) throw new Error('The collector review did not complete.')
      setCollectors((current) => current.map((collector) =>
        collector.id === collectorId ? { ...collector, verificationStatus: status } : collector,
      ))
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not update the collector review.')
    } finally {
      setUpdatingId(null)
    }
  }

  if (!loading && !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto mb-4 text-amber-600" size={42} />
          <h1 className="text-xl font-bold text-gray-900">Administrator access required</h1>
          <p className="mt-2 text-sm text-gray-600">Sign in with an account that belongs to the ADMINS group.</p>
          <Link to="/" className="mt-5 inline-block rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white">Return home</Link>
        </div>
      </div>
    )
  }

  return (
    <DashboardLayout
      role="admin"
      title="Admin Dashboard"
      subtitle="Review collector profiles and manage verification"
      userName="WasteConnect Admin"
    >
      <div className="space-y-6">
        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Collector profiles</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">{loading ? '…' : collectors.length}</p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <p className="text-sm text-amber-800">Awaiting review</p>
            <p className="mt-2 text-2xl font-bold text-amber-900">{loading ? '…' : pendingCount}</p>
          </div>
        </section>

        {loadError && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{loadError}</p>}
        {actionError && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{actionError}</p>}

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 p-5">
            <h2 className="font-bold text-gray-900">Collector verification queue</h2>
            <p className="mt-1 text-sm text-gray-500">Collectors must be available and have matching service areas, waste types, and capacity. After updating a verified collector’s profile, refresh matching here.</p>
          </div>

          {loading ? (
            <p className="p-8 text-center text-sm text-gray-500">Loading collector profiles...</p>
          ) : visibleCollectors.length ? (
            <div className="divide-y divide-gray-100">
              {visibleCollectors.map((collector) => {
                const status = collector.verificationStatus || 'PENDING'
                return (
                  <article key={collector.id} className="p-5 md:p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{collector.businessName || collector.collectorName || 'Collector'}</h3>
                        <p className="mt-1 text-sm text-gray-500">{collector.collectorName || 'Collector name not provided'}</p>
                      </div>
                      <StatusBadge status={status.toLowerCase()} />
                    </div>

                    <div className="mt-4 grid gap-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-600 sm:grid-cols-2">
                      <p className="flex items-center gap-2"><Phone size={16} className="text-green-700" />{collector.phoneNumber || 'No phone provided'}</p>
                      <p className="flex items-center gap-2"><Building2 size={16} className="text-green-700" />Capacity: {collector.capacityKg ?? 'Not set'} kg</p>
                      <p className="flex items-start gap-2 sm:col-span-2"><MapPin size={16} className="mt-0.5 shrink-0 text-green-700" />Service areas: {collector.serviceAreas || 'Not set'}</p>
                      <p className="flex items-start gap-2 sm:col-span-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-green-700" />Waste types: {collector.wasteTypes || 'Not set'}</p>
                      <p className="flex items-center gap-2"><Clock3 size={16} className="text-green-700" />{collector.isAvailable ? 'Available for requests' : 'Currently unavailable'}</p>
                    </div>

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        onClick={() => reviewCollector(collector.id, 'REJECTED')}
                        disabled={updatingId === collector.id}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                      >
                        <XCircle size={17} />
                        {status === 'REJECTED' ? 'Keep Rejected' : 'Reject'}
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewCollector(collector.id, 'VERIFIED')}
                        disabled={updatingId === collector.id}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-60"
                      >
                        <CheckCircle2 size={17} />
                        {updatingId === collector.id ? 'Saving...' : status === 'VERIFIED' ? 'Refresh matches' : 'Approve collector'}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="p-10 text-center">
              <ShieldCheck className="mx-auto mb-3 text-gray-300" size={38} />
              <h3 className="font-semibold text-gray-800">No collector profiles yet</h3>
              <p className="mt-1 text-sm text-gray-500">Collector sign-ups will appear here for review.</p>
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  )
}

export default AdminDashboard
