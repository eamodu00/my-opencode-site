import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, KeyRound, Link2Off } from 'lucide-react'
import { useAuth } from '../../app/AuthProvider'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getSupabase } from '../../lib/supabase/client'
import { authErrorMessage } from '../../lib/auth/errors'
import { useToast } from '../../components/ui/Toast'
import { Button, buttonClasses } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { Input } from '../../components/ui/Input'
import { Spinner } from '../../components/ui/Spinner'
import { AuthHeading, AuthShell, ConfigNotice, FormError } from './AuthShell'

const MIN_PASSWORD = 8

export function ResetPasswordPage() {
  usePageTitle('Set a new password — EDGELOG')
  const { user, loading, configured } = useAuth()
  const navigate = useNavigate()
  const { notify } = useToast()

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  // The recovery token has already been exchanged for a session by supabase-js.
  // Remove it from the address bar so a refresh cannot replay it.
  useEffect(() => {
    if (!user) return
    const url = new URL(window.location.href)
    if (url.searchParams.has('code')) {
      url.search = ''
      window.history.replaceState({}, '', url.toString())
    }
  }, [user])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!configured || !user) return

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
    const { error: updateError } = await getSupabase().auth.updateUser({ password })
    setPending(false)

    if (updateError) {
      setError(authErrorMessage(updateError))
      return
    }

    notify('Password updated. You are signed in.', 'success')
    navigate('/journal', { replace: true })
  }

  if (loading) {
    return (
      <AuthShell>
        <div className="flex flex-col items-center gap-4 py-10 text-center">
          <Spinner size={18} />
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fog-500">
            Checking your recovery link
          </p>
        </div>
      </AuthShell>
    )
  }

  if (!configured) {
    return (
      <AuthShell>
        <AuthHeading
          eyebrow="Reset password"
          title="Recovery is not connected."
          description="This build has no Supabase project attached, so no recovery link can be verified."
        />
        <div className="mt-7 space-y-4">
          <ConfigNotice />
          <Link to="/demo" className={buttonClasses({ variant: 'secondary', size: 'lg', className: 'w-full' })}>
            Open the demo journal
          </Link>
        </div>
      </AuthShell>
    )
  }

  if (!user) {
    return (
      <AuthShell>
        <AuthHeading
          eyebrow="Reset password"
          title="This link cannot be used."
          description="Recovery links are single-use and expire quickly. Request a fresh one and open it in the same browser."
        />

        <div className="mt-7 space-y-4">
          <div className="rounded-2xl border border-white/[0.08] bg-ink-900/60 p-5 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-coral/25 bg-coral/[0.07]">
              <Link2Off className="h-4 w-4 text-coral" />
            </div>
            <p className="mt-3 text-[12.5px] leading-relaxed text-fog-300">
              Either the link has already been used, or it was opened in a different browser from
              the one that requested it.
            </p>
          </div>

          <Link
            to="/forgot-password"
            className={buttonClasses({ variant: 'primary', size: 'lg', className: 'w-full' })}
          >
            Request a new link
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/login"
            className={buttonClasses({ variant: 'ghost', size: 'md', className: 'w-full' })}
          >
            Back to log in
          </Link>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <AuthHeading
        eyebrow="Reset password"
        title="Set a new password."
        description={
          <>
            Signing in as{' '}
            <span className="font-mono text-[11.5px] text-fog-200">{user.email}</span>. Your trades
            are not affected.
          </>
        }
      />

      <div className="mt-7">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error ? <FormError>{error}</FormError> : null}

          <Field label="New password" htmlFor="reset-password">
            <Input
              id="reset-password"
              type="password"
              name="password"
              autoComplete="new-password"
              autoFocus
              required
              placeholder="8+ characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>

          <Field label="Confirm new password" htmlFor="reset-confirm">
            <Input
              id="reset-confirm"
              type="password"
              name="confirm"
              autoComplete="new-password"
              required
              placeholder="Repeat the password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
          </Field>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            loading={pending}
          >
            <KeyRound className="h-4 w-4" />
            Update password
          </Button>
        </form>

        <p className="mt-4 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-fog-600">
          This changes the password for this account only
        </p>
      </div>
    </AuthShell>
  )
}
