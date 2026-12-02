import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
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

const MIN_PASSWORD = 8

export function SignupPage() {
  usePageTitle('Create account — EDGELOG')
  const { user, loading, configured } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  if (loading) return <RouteLoading label="Checking your session" />
  if (user) return <Navigate to="/journal" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!configured) return

    setError(null)

    if (password.length < MIN_PASSWORD) {
      setError(`Use a password of at least ${MIN_PASSWORD} characters.`)
      return
    }
    if (password !== confirm) {
      setError('The two passwords do not match.')
      return
    }

    setPending(true)

    const { data, error: signUpError } = await getSupabase().auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() || null },
        emailRedirectTo: `${window.location.origin}/verify-email`,
      },
    })

    setPending(false)

    if (signUpError) {
      setError(authErrorMessage(signUpError))
      return
    }

    if (data.session) {
      navigate('/journal', { replace: true })
      return
    }

    navigate(`/verify-email?email=${encodeURIComponent(email.trim())}`, { replace: true })
  }

  return (
    <AuthShell>
      <AuthHeading
        eyebrow="Create account"
        title="Start the record."
        description="One account holds your journal across devices. The demo needs no sign-up."
      />

      <div className="mt-7 space-y-4">
        <ConfigNotice />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error ? <FormError>{error}</FormError> : null}

          <Field label="Name" htmlFor="signup-name" optional>
            <Input
              id="signup-name"
              type="text"
              name="name"
              autoComplete="name"
              disabled={!configured}
              placeholder="How the journal should address you"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
          </Field>

          <Field label="Email" htmlFor="signup-email">
            <Input
              id="signup-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              disabled={!configured}
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>

          <Field
            label="Password"
            htmlFor="signup-password"
            hint={<span className="font-mono text-[9px] text-fog-600">8+ characters</span>}
          >
            <Input
              id="signup-password"
              type="password"
              name="password"
              autoComplete="new-password"
              required
              disabled={!configured}
              placeholder="Choose a password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>

          <Field label="Confirm password" htmlFor="signup-confirm">
            <Input
              id="signup-confirm"
              type="password"
              name="confirm"
              autoComplete="new-password"
              required
              disabled={!configured}
              placeholder="Repeat the password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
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
            Create account
            <ArrowRight className="h-4 w-4" />
          </Button>

          <p className="text-center font-mono text-[9px] leading-relaxed text-fog-600">
            By creating an account you agree to the{' '}
            <Link to="/terms" className="text-fog-400 underline decoration-white/15 underline-offset-2 hover:text-fog-200">
              terms
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="text-fog-400 underline decoration-white/15 underline-offset-2 hover:text-fog-200">
              privacy policy
            </Link>
            .
          </p>
        </form>

        <p className="text-center text-[12px] text-fog-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-fog-200 underline decoration-white/20 underline-offset-4 transition-colors hover:text-acid"
          >
            Log in
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
