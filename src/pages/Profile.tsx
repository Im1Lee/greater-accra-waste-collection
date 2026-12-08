
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Phone,
  Save,
  User,
} from 'lucide-react'

import DashboardLayout from '../layout/DashboardLayout'

function Profile() {
  const [profile, setProfile] = useState({
    fullName: 'WasteConnect User',
    phoneNumber: '',
    role: 'HOUSEHOLD',
    suburb: '',
    city: 'Accra',
  })

  const [saved, setSaved] = useState(false)

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setProfile({
      ...profile,
      [event.target.name]: event.target.value,
    })
    setSaved(false)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaved(true)
  }

  return (
    <DashboardLayout
      title="My Profile"
      subtitle="Manage your personal and contact information"
      userName={profile.fullName}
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

        {/* Profile heading */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-700">
              <User size={38} />
            </div>

            <div className="text-center sm:text-left">
              <h2 className="text-xl font-bold text-gray-900">
                {profile.fullName}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                WasteConnect Account
              </p>
              <span className="mt-2 inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                {profile.role}
              </span>
            </div>
          </div>
        </section>

        {/* Profile form */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 md:p-8">
          <div className="mb-7">
            <h2 className="text-lg font-bold text-gray-900">
              Personal Information
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Update the information associated with your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Full Name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  name="fullName"
                  value={profile.fullName}
                  onChange={handleChange}
                  required
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Phone Number
              </label>

              <div className="relative">
                <Phone
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="tel"
                  name="phoneNumber"
                  value={profile.phoneNumber}
                  onChange={handleChange}
                  placeholder="e.g. 0241234567"
                  className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-900">
                <MapPin size={19} className="text-green-700" />
                Location Information
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Suburb
                  </label>

                  <input
                    type="text"
                    name="suburb"
                    value={profile.suburb}
                    onChange={handleChange}
                    placeholder="e.g. Madina"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    City
                  </label>

                  <input
                    type="text"
                    name="city"
                    value={profile.city}
                    onChange={handleChange}
                    placeholder="e.g. Accra"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Account Type
              </label>

              <select
                name="role"
                value={profile.role}
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500"
              >
                <option value="HOUSEHOLD">Household</option>
                <option value="COLLECTOR">Collector</option>
              </select>

              <p className="mt-2 text-xs text-gray-400">
                Your account type cannot be changed here.
              </p>
            </div>

            <div className="flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
              {saved && (
                <p className="flex items-center gap-2 text-sm font-medium text-green-700">
                  <CheckCircle2 size={17} />
                  Changes saved in this demo.
                </p>
              )}

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 sm:ml-auto"
              >
                <Save size={17} />
                Save Changes
              </button>
            </div>

          </form>
        </section>
      </div>
    </DashboardLayout>
  )
}

export default Profile
