import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, MailCheck } from 'lucide-react'
import { useAuth } from '../../app/AuthProvider'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getSupabase } from '../../lib/supabase/client'
import { authErrorMessage } from '../../lib/auth/errors'
import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { Input } from '../../components/ui/Input'
import { AuthHeading, AuthShell, ConfigNotice, FormError } from './AuthShell'

export function ForgotPasswordPage() {
  usePageTitle('Reset password — EDGELOG')
  const { configured } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!configured) return

    setError(null)
    setPending(true)

    const { error: resetError } = await getSupabase().auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo: `${window.location.origin}/reset-password` },
    )

    setPending(false)

    if (resetError) {
      setError(authErrorMessage(resetError))
      return
    }

    // Deliberately not confirming whether the address exists.
    setSentTo(email.trim())
  }

  return (
    <AuthShell>
      <AuthHeading
        eyebrow="Reset password"
        title={sentTo ? 'Check your inbox.' : 'Recover access.'}
        description={
          sentTo
            ? 'The recovery link is valid for a short window and can only be used once.'
            : 'Enter the address on your account and we will send a single-use recovery link.'
        }
      />

      <div className="mt-7 space-y-4">
        <ConfigNotice />

        {sentTo ? (
          <>
            <div className="rounded-2xl border border-white/[0.08] bg-ink-900/60 p-5 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-mint/25 bg-mint/[0.07]">
                <MailCheck className="h-4 w-4 text-mint" />
              </div>
              <p className="mt-3 text-[12.5px] text-fog-300">
                If an account exists for{' '}
                <span className="font-mono text-[11.5px] text-fog-100">{sentTo}</span>, a recovery
                link is on its way.
              </p>
              <p className="mt-2 text-[11.5px] leading-relaxed text-fog-500">
                Nothing arrived? Check spam, then request another link.
              </p>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="lg"
              className="w-full"
              onClick={() => {
                setSentTo(null)
                setError(null)
              }}
            >
              Send another link
            </Button>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error ? <FormError>{error}</FormError> : null}

            <Field label="Email" htmlFor="forgot-email">
              <Input
                id="forgot-email"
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

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={pending}
              disabled={!configured}
              className="w-full disabled:bg-ink-800 disabled:text-fog-500 disabled:shadow-none disabled:opacity-100"
            >
              Send recovery link
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        )}

        <p className="text-center text-[12px] text-fog-500">
          Remembered it?{' '}
          <Link
            to="/login"
            className="text-fog-200 underline decoration-white/20 underline-offset-4 transition-colors hover:text-acid"
          >
            Back to log in
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
