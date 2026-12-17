
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { fetchAuthSession, getCurrentUser, signIn, signOut, signUp, confirmSignUp } from 'aws-amplify/auth'
import { generateClient } from 'aws-amplify/data'
import type { Schema } from '../../amplify/data/resource'
import { User, Mail, Lock, ArrowRight } from 'lucide-react'

const dataClient = generateClient<Schema>()

type AccountRole = 'HOUSEHOLD' | 'COLLECTOR'

async function getAccountDashboard(preferredRole?: AccountRole) {
  const user = await getCurrentUser()
  const session = await fetchAuthSession()
  const groups = session.tokens?.accessToken.payload['cognito:groups']
  const isAdmin = Array.isArray(groups) && groups.includes('ADMINS')

  // The shared Sign In entry point sends admins to their dashboard. A
  // role-specific entry point can open that same user's collector dashboard
  // when the saved account role matches the selected destination.
  if (isAdmin && !preferredRole) return '/dashboard/admin'

  const { data: profile, errors } = await dataClient.models.UserProfile.get({
    id: user.userId,
  })

  if (errors?.length) {
    throw new Error('Your account is signed in, but its profile could not be loaded. Please try again.')
  }

  if (preferredRole && profile?.role === preferredRole) {
    return preferredRole === 'HOUSEHOLD'
      ? '/dashboard/household'
      : '/dashboard/collector'
  }

  if (isAdmin) return '/dashboard/admin'
  if (profile?.role === 'HOUSEHOLD') return '/dashboard/household'
  if (profile?.role === 'COLLECTOR') return '/dashboard/collector'

  throw new Error('Your account profile is missing its account type. Please contact support.')
}

async function clearExistingSession() {
  try {
    await getCurrentUser()
  } catch {
    return
  }

  await signOut()
}

function Auth() {
  const location = useLocation()
  const navigate = useNavigate()
  const initialMode = location.state?.mode
  const initialRole = location.state?.role
  const preferredRole: AccountRole | undefined =
    initialRole === 'HOUSEHOLD' || initialRole === 'COLLECTOR'
      ? initialRole
      : undefined

  const [isLogin, setIsLogin] = useState(initialMode !== 'signup')
  const [needsConfirmation, setNeedsConfirmation] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState(initialRole || 'HOUSEHOLD')
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      if (needsConfirmation) {
        await confirmSignUp({
          username: email,
          confirmationCode: code,
          options: {
            clientMetadata: {
              role,
            },
          },
        })

        setNeedsConfirmation(false)
        setIsLogin(true)
        setMessage('Account confirmed! You can now sign in.')
      } else if (isLogin) {
        // Clear any previously signed-in account first so this login uses the
        // email entered here rather than routing as the old user.
        await clearExistingSession()
        const result = await signIn({ username: email, password })

        if (result.isSignedIn) {
          navigate(await getAccountDashboard(preferredRole), { replace: true })
        } else {
          setMessage('Additional verification is required to complete sign-in.')
        }
      } else {
        await clearExistingSession()
        await signUp({
          username: email,
          password,
          options: {
            userAttributes: {
              email,
              name: fullName,
            },
            clientMetadata: {
              role,
            },
          },
        })

        setNeedsConfirmation(true)
        setMessage('Check your email for your confirmation code.')
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-green-100 text-green-700">
            <User size={28} />
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            {needsConfirmation
              ? 'Verify your email'
              : isLogin
                ? 'Welcome back'
                : 'Create your account'}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {needsConfirmation
              ? 'Enter the confirmation code sent to your email.'
              : 'Access your WasteConnect account.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {!needsConfirmation && !isLogin && (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Full name
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Account type
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                >
                  <option value="HOUSEHOLD">Household</option>
                  <option value="COLLECTOR">Waste Collector</option>
                </select>
              </div>
            </>
          )}

          {!needsConfirmation ? (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 outline-none focus:border-green-600"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3.5 text-gray-400" size={18} />
                  <input
                    required
                    type="password"
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 outline-none focus:border-green-600"
                    placeholder="Enter your password"
                  />
                </div>
              </div>
            </>
          ) : (
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Confirmation code
              </label>
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                placeholder="Enter the code from your email"
              />
            </div>
          )}

          {message && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 py-3 font-semibold text-white transition hover:bg-green-800 disabled:opacity-50"
          >
            {loading
              ? 'Please wait...'
              : needsConfirmation
                ? 'Confirm account'
                : isLogin
                  ? 'Sign in'
                  : 'Create account'}
            <ArrowRight size={18} />
          </button>
        </form>

        {!needsConfirmation && (
          <p className="mt-6 text-center text-sm text-gray-600">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin)
                setMessage('')
              }}
              className="font-semibold text-green-700 hover:underline"
            >
              {isLogin ? 'Create account' : 'Sign in'}
            </button>
          </p>
        )}
      </div>
    </div>
  )
}

export default Auth
