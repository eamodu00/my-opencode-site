import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, MailCheck, RefreshCw } from 'lucide-react'
import { useAuth } from '../../app/AuthProvider'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getSupabase } from '../../lib/supabase/client'
import { authErrorMessage } from '../../lib/auth/errors'
import { Button, buttonClasses } from '../../components/ui/Button'
import { AuthHeading, AuthShell, ConfigNotice, FormError, FormSuccess } from './AuthShell'

const RESEND_COOLDOWN = 45

export function VerifyEmailPage() {
  usePageTitle('Verify email — EDGELOG')
  const { user, loading, configured } = useAuth()
  const [searchParams] = useSearchParams()
  const email = searchParams.get('email')?.trim() ?? ''

  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setInterval(() => {
      setCooldown((seconds) => (seconds <= 1 ? 0 : seconds - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [cooldown])

  async function handleResend() {
    if (!configured || !email || cooldown > 0) return

    setError(null)
    setNotice(null)
    setPending(true)

    const { error: resendError } = await getSupabase().auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: `${window.location.origin}/verify-email` },
    })

    setPending(false)

    if (resendError) {
      setError(authErrorMessage(resendError))
      return
    }

    setNotice('A new confirmation email has been requested.')
    setCooldown(RESEND_COOLDOWN)
  }

  if (loading) {
    return (
      <AuthShell>
        <div className="flex flex-col items-center gap-4 py-10 text-center">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/10 border-t-acid" />
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fog-500">
            Verifying your address
          </p>
        </div>
      </AuthShell>
    )
  }

  if (user) {
    return (
      <AuthShell>
        <AuthHeading
          eyebrow="Email verified"
          title="The journal is ready."
          description={
            user.email ? (
              <>
                <span className="font-mono text-[11.5px] text-fog-200">{user.email}</span> is
                confirmed and signed in.
              </>
            ) : (
              'Your address is confirmed and signed in.'
            )
          }
        />

        <div className="mt-7 space-y-4">
          <div className="rounded-2xl border border-mint/20 bg-mint/[0.05] p-5 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-mint/25 bg-mint/[0.08]">
              <MailCheck className="h-4 w-4 text-mint" />
            </div>
            <p className="mt-3 text-[12.5px] leading-relaxed text-fog-300">
              Nothing else to do. Open your journal and log the first trade.
            </p>
          </div>

          <Link
            to="/journal"
            className={buttonClasses({ variant: 'primary', size: 'lg', className: 'w-full' })}
          >
            Open my journal
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <AuthHeading
        eyebrow="Verify email"
        title="One link to confirm."
        description={
          email ? (
            <>
              We asked Supabase Auth to send a confirmation link to{' '}
              <span className="font-mono text-[11.5px] text-fog-200">{email}</span>.
            </>
          ) : (
            'Open the confirmation link from the email you signed up with.'
          )
        }
      />

      <div className="mt-7 space-y-4">
        <ConfigNotice />

        {notice ? <FormSuccess>{notice}</FormSuccess> : null}
        {error ? <FormError>{error}</FormError> : null}

        <div className="rounded-2xl border border-white/[0.08] bg-ink-900/60 p-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-acid/20 bg-acid/[0.07]">
              <MailCheck className="h-4 w-4 text-acid" />
            </div>
            <div>
              <p className="text-[12.5px] text-fog-200">Open the link on this device</p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-fog-500">
                Confirmation links are single-use and expire. If the email has not arrived after a
                minute, check spam, then request another.
              </p>
            </div>
          </div>
        </div>

        {email ? (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full"
            loading={pending}
            disabled={!configured || cooldown > 0}
            onClick={handleResend}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend confirmation email'}
          </Button>
        ) : (
          <Link
            to="/signup"
            className={buttonClasses({ variant: 'secondary', size: 'lg', className: 'w-full' })}
          >
            Back to sign up
          </Link>
        )}

        <p className="text-center text-[12px] text-fog-500">
          Already confirmed?{' '}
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
