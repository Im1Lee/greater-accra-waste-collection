
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Package,
  Recycle,
} from 'lucide-react'

import DashboardLayout from '../layout/DashboardLayout'
import { generateClient } from 'aws-amplify/data'
import type { Schema } from '../../amplify/data/resource'

const client = generateClient<Schema>()

function NewCollectionRequest() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    wasteType: '',
    description: '',
    quantityKg: '',
    pickupAddress: '',
    suburb: '',
    contactPhone: '',
    preferredDate: '',
  })

  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [matchMessage, setMatchMessage] = useState('')

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    })
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setErrorMessage('')

    try {
      const { data, errors } = await client.models.CollectionRequest.create({
        wasteType: formData.wasteType,
        description: formData.description || undefined,
        quantityKg: Number(formData.quantityKg),
        pickupAddress: formData.pickupAddress,
        suburb: formData.suburb,
        contactPhone: formData.contactPhone,
        preferredDate: new Date(`${formData.preferredDate}T12:00:00`).toISOString(),
      })

      if (errors?.length) {
        throw new Error(errors.map((item) => item.message).join(' '))
      }
      if (!data) throw new Error('The request could not be saved. Please try again.')

      try {
        const matchResult = await client.mutations.matchCollectors({ requestId: data.id })
        if (matchResult.errors?.length) {
          setMatchMessage('Your request is saved. Collector matching could not start yet; you can still track it in My Requests.')
        } else if (matchResult.data?.startsWith('No suitable')) {
          setMatchMessage('Your request is saved. No available, verified collector matches it yet, but you can track it in My Requests.')
        } else {
          setMatchMessage('Your request is saved and matching collectors have been notified.')
        }
      } catch {
        setMatchMessage('Your request is saved. Collector matching could not start yet; you can still track it in My Requests.')
      }

      setSubmitted(true)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'The request could not be saved. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <DashboardLayout
        title="Collection Request"
        subtitle="Submit a waste collection request"
        userName="Household User"
        role="household"
      >
        <div className="mx-auto max-w-xl rounded-2xl border border-green-100 bg-white p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto mb-4 text-green-600" size={56} />

          <h2 className="text-2xl font-bold text-gray-900">
            Request Submitted!
          </h2>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            {matchMessage || 'Your request has been saved to your account. You can view its status in My Requests.'}
          </p>

          <button
            onClick={() => navigate('/dashboard/household/requests')}
            className="mt-6 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
          >
            View My Requests
          </button>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout
      title="New Collection Request"
      subtitle="Provide details about the waste you want collected"
      userName="Household User"
      role="household"
    >
      <div className="mx-auto max-w-3xl space-y-6">

        <Link
          to="/dashboard/household"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-green-700"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 md:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-700">
              <Recycle size={24} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Waste Collection Details
              </h2>
              <p className="text-sm text-gray-500">
                Fill in the details below to request a pickup.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Waste Type *
              </label>

              <select
                name="wasteType"
                value={formData.wasteType}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
              >
                <option value="">Select waste type</option>
                <option value="Household waste">Household waste</option>
                <option value="Plastic waste">Plastic waste</option>
                <option value="Organic waste">Organic waste</option>
                <option value="Paper and cardboard">Paper and cardboard</option>
                <option value="Electronic waste">Electronic waste</option>
                <option value="Construction waste">Construction waste</option>
                <option value="Mixed waste">Mixed waste</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Waste Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                placeholder="Briefly describe the waste you want collected..."
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Estimated Quantity (kg) *
              </label>

              <div className="relative">
                <Package
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="number"
                  name="quantityKg"
                  value={formData.quantityKg}
                  onChange={handleChange}
                  min="1"
                  required
                  placeholder="e.g. 25"
                  className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-900">
                <MapPin size={19} className="text-green-700" />
                Pickup Location
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Pickup Address *
                  </label>

                  <input
                    type="text"
                    name="pickupAddress"
                    value={formData.pickupAddress}
                    onChange={handleChange}
                    required
                    placeholder="House number, street or landmark"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Suburb *
                  </label>

                  <input
                    type="text"
                    name="suburb"
                    value={formData.suburb}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Madina, Adenta, East Legon"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-900">
                <CalendarDays size={19} className="text-green-700" />
                Collection Schedule
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Contact Phone Number *
                  </label>

                  <input
                    type="tel"
                    name="contactPhone"
                    value={formData.contactPhone}
                    onChange={handleChange}
                    required
                    placeholder="e.g. 0241234567"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Preferred Collection Date *
                  </label>

                  <input
                    type="date"
                    name="preferredDate"
                    value={formData.preferredDate}
                    onChange={handleChange}
                    min={new Date().toISOString().split('T')[0]}
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
              <Link
                to="/dashboard/household"
                className="rounded-xl border border-gray-200 px-6 py-3 text-center text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-green-700 px-7 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-wait disabled:opacity-60"
              >
                {submitting ? 'Saving request...' : 'Submit Collection Request'}
              </button>
            </div>

            {errorMessage && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {errorMessage}
              </p>
            )}

          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default NewCollectionRequest
