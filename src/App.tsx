
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Home from './pages/Home'
import Auth from './pages/Auth'
import HouseholdDashboard from './pages/HouseholdDashboard'
import NewCollectionRequest from './pages/NewCollectionRequest'
import HouseholdRequests from './pages/HouseholdRequests'
import CollectorDashboard from './pages/CollectorDashboard'
import CollectorOffers from './pages/CollectorOffers'
import Profile from './pages/Profile'
import CollectorProfile from './pages/CollectorProfile'
import AdminDashboard from './pages/AdminDashboard'
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/dashboard/profile" element={<Profile />} />
        <Route path="/dashboard/admin" element={<AdminDashboard />} />
        <Route
          path="/dashboard/household"
          element={<HouseholdDashboard />}
        />
        <Route
  path="/dashboard/household/new-request"
  element={<NewCollectionRequest />}
/>
<Route
  path="/dashboard/household/requests"
  element={<HouseholdRequests />}
/>
<Route
  path="/dashboard/collector"
  element={<CollectorDashboard />}
/>
<Route
  path="/dashboard/collector/offers"
  element={<CollectorOffers />}
/>
<Route
  path="/dashboard/collector/profile"
  element={<CollectorProfile />}
/>
      </Routes>
    </BrowserRouter>
  )
}

export default App
