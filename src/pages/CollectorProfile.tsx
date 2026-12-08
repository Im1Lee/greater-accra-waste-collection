
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2,
  Phone,
  MapPin,
  Recycle,
  Weight,
  Save,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react'

import DashboardLayout from '../layout/DashboardLayout'

const serviceAreaOptions = [
  'Accra Central',
  'Madina',
  'Adenta',
  'Tema',
  'Ashaiman',
  'East Legon',
  'Dansoman',
  'Kasoa',
  'Lapaz',
  'Achimota',
]

const wasteTypeOptions = [
  'Household Waste',
  'Plastic Waste',
  'Paper and Cardboard',
  'Organic Waste',
  'Electronic Waste',
  'Construction Waste',
]

function CollectorProfile() {
  const [businessName, setBusinessName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [serviceAreas, setServiceAreas] = useState<string[]>([])
  const [wasteTypes, setWasteTypes] = useState<string[]>([])
  const [capacityKg, setCapacityKg] = useState('')
  const [isAvailable, setIsAvailable] = useState(true)
  const [saved, setSaved] = useState(false)

  const toggleOption = (
    value: string,
    selected: string[],
    update: (values: string[]) => void
  ) => {
    update(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value]
    )
    setSaved(false)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaved(true)

    // This currently updates the page state only.
    // AWS Amplify integration will be added later.
  }

  return (
    <DashboardLayout
      role="collector"
      title="Collector Profile"
      subtitle="Manage your waste collection business information"
    >
      <div className="mx-auto max-w-4xl space-y-6">

        <Link
          to="/dashboard/collector"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-green-700"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-8">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700">
              <Building2 size={25} />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              Business Information
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Provide accurate information about your collection business.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Business Name
              </label>

              <div className="relative">
                <Building2
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={businessName}
                  onChange={(event) => {
                    setBusinessName(event.target.value)
                    setSaved(false)
                  }}
                  placeholder="Enter your business name"
                  required
                  className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Contact Phone Number
              </label>

              <div className="relative">
                <Phone
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(event) => {
                    setPhoneNumber(event.target.value)
                    setSaved(false)
                  }}
                  placeholder="e.g. 024 000 0000"
                  required
                  className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center gap-2">
                <MapPin size={18} className="text-green-700" />
                <label className="text-sm font-semibold text-gray-700">
                  Service Areas
                </label>
              </div>

              <p className="mb-3 text-xs text-gray-500">
                Select the areas where you provide collection services.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {serviceAreaOptions.map((area) => (
                  <label
                    key={area}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-3 text-sm text-gray-700 hover:border-green-500"
                  >
                    <input
                      type="checkbox"
                      checked={serviceAreas.includes(area)}
                      onChange={() =>
                        toggleOption(area, serviceAreas, setServiceAreas)
                      }
                      className="h-4 w-4 accent-green-600"
                    />
                    {area}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center gap-2">
                <Recycle size={18} className="text-green-700" />
                <label className="text-sm font-semibold text-gray-700">
                  Waste Types Handled
                </label>
              </div>

              <p className="mb-3 text-xs text-gray-500">
                Select the categories of waste your business can collect.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {wasteTypeOptions.map((type) => (
                  <label
                    key={type}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-3 text-sm text-gray-700 hover:border-green-500"
                  >
                    <input
                      type="checkbox"
                      checked={wasteTypes.includes(type)}
                      onChange={() =>
                        toggleOption(type, wasteTypes, setWasteTypes)
                      }
                      className="h-4 w-4 accent-green-600"
                    />
                    {type}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Weight size={18} className="text-green-700" />
                Collection Capacity (KG)
              </label>

              <input
                type="number"
                min="1"
                value={capacityKg}
                onChange={(event) => {
                  setCapacityKg(event.target.value)
                  setSaved(false)
                }}
                placeholder="e.g. 500"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />

              <p className="mt-2 text-xs text-gray-500">
                Enter the maximum weight of waste you can collect.
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-gray-800">
                    Collection Availability
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Let households know whether you are currently available.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsAvailable(!isAvailable)
                    setSaved(false)
                  }}
                  className={`relative h-7 w-12 rounded-full transition ${
                    isAvailable ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                  aria-label="Toggle collection availability"
                  aria-pressed={isAvailable}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                      isAvailable ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              <p className={`mt-3 text-sm font-medium ${
                isAvailable ? 'text-green-700' : 'text-gray-500'
              }`}>
                {isAvailable ? 'Currently available' : 'Currently unavailable'}
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={22}
                  className="mt-0.5 text-amber-600"
                />
                <div>
                  <p className="font-semibold text-gray-800">
                    Verification Status
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    Your business profile will require verification before you
                    can receive eligible collection requests.
                  </p>
                  <span className="mt-3 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                    Pending Verification
                  </span>
                </div>
              </div>
            </div>

            {saved && (
              <div className="flex items-center gap-2 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-700">
                <CheckCircle2 size={19} />
                Your profile information has been saved on this page.
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800"
            >
              <Save size={18} />
              Save Collector Profile
            </button>

          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default CollectorProfile
