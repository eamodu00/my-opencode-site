import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '../../app/AuthProvider'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getSupabase } from '../../lib/supabase/client'
import { authErrorMessage } from '../../lib/auth/errors'
import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { Input } from '../../components/ui/Input'
import { RouteLoading } from '../../app/ProtectedRoute'
import { AuthHeading, AuthShell, ConfigNotice, FormError } from './AuthShell'

/** Only allow same-origin paths as a post-login destination. */
function safeNext(value: string | null): string {
  if (!value) return '/journal'
  if (!value.startsWith('/') || value.startsWith('//')) return '/journal'
  return value
}

export function LoginPage() {
  usePageTitle('Log in — EDGELOG')
  const { user, loading, configured } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const next = safeNext(searchParams.get('next'))

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  if (loading) return <RouteLoading label="Checking your session" />
  if (user) return <Navigate to={next} replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!configured) return

    setError(null)
    setPending(true)

    const { error: signInError } = await getSupabase().auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    setPending(false)

    if (signInError) {
      setError(authErrorMessage(signInError))
      return
    }

    navigate(next, { replace: true })
  }

  return (
    <AuthShell>
      <AuthHeading
        eyebrow="Log in"
        title="Back to the record."
        description="Your journal, your history and your edge — exactly where you left them."
      />

      <div className="mt-7 space-y-4">
        <ConfigNotice />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error ? <FormError>{error}</FormError> : null}

          <Field label="Email" htmlFor="login-email">
            <Input
              id="login-email"
              type="email"
              name="email"
              autoComplete="email"
              autoFocus
              required
              disabled={!configured}
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>

          <Field
            label="Password"
            htmlFor="login-password"
            hint={
              <Link
                to="/forgot-password"
                className="text-acid/80 underline decoration-acid/25 underline-offset-4 transition-colors hover:text-acid"
              >
                Forgot password?
              </Link>
            }
          >
            <Input
              id="login-password"
              type="password"
              name="password"
              autoComplete="current-password"
              required
              disabled={!configured}
              placeholder="Your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={pending}
            disabled={!configured}
            className="w-full disabled:bg-ink-800 disabled:text-fog-500 disabled:shadow-none disabled:opacity-100"
          >
            Log in
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <p className="text-center text-[12px] text-fog-500">
          New to EDGELOG?{' '}
          <Link
            to="/signup"
            className="text-fog-200 underline decoration-white/20 underline-offset-4 transition-colors hover:text-acid"
          >
            Create an account
          </Link>
        </p>

        <div className="flex items-center gap-3 pt-1">
          <span className="h-px flex-1 bg-white/[0.07]" />
          <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-fog-600">or</span>
          <span className="h-px flex-1 bg-white/[0.07]" />
        </div>

        <Link
          to="/demo"
          className="flex h-10 w-full items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.02] text-[12.5px] text-fog-300 transition-colors hover:border-white/[0.14] hover:text-fog-100"
        >
          Open the demo journal instead
        </Link>
      </div>
    </AuthShell>
  )
}
