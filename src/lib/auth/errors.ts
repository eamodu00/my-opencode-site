import type { AuthError } from '@supabase/supabase-js'

/**
 * Supabase returns terse messages. Translate the common ones into something a
 * trader can act on, and fall back to the original text so a new error is
 * never hidden.
 */
export function authErrorMessage(error: AuthError): string {
  const message = error.message.toLowerCase()

  if (message.includes('invalid login credentials')) {
    return 'That email and password combination is not recognised.'
  }
  if (message.includes('email not confirmed')) {
    return 'This address has not been confirmed yet. Open the confirmation link in your inbox first.'
  }
  if (message.includes('user already registered')) {
    return 'An account already exists for this address. Log in instead, or reset the password.'
  }
  if (message.includes('password should be at least')) {
    return 'Use a password of at least 8 characters.'
  }
  if (message.includes('should be different from the old password')) {
    return 'Choose a password different from the current one.'
  }
  if (message.includes('rate limit') || message.includes('too many requests')) {
    return 'Too many attempts in a short window. Wait a minute before trying again.'
  }
  if (message.includes('auth session missing') || message.includes('session missing')) {
    return 'This link is no longer valid. Request a new one and try again.'
  }
  if (message.includes('token has expired') || message.includes('invalid or expired')) {
    return 'This link has expired. Request a new one and try again.'
  }
  if (message.includes('unable to validate email address')) {
    return 'Enter a valid email address.'
  }

  return error.message
}
