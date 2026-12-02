import { useMemo, useRef, useState, type FormEvent } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Sparkles,
} from 'lucide-react'
import type { Direction, Session, TradeDraft, TradeWithMetrics } from '../types'
import { COMMON_PAIRS, DEMO_SETUPS } from '../lib/seed'
import { formatMoney, formatR } from '../lib/format'
import { cn, pipSize, toDateTimeInput } from '../lib/utils'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { Field } from './ui/Field'
import { Input } from './ui/Input'
import { Select } from './ui/Select'
import { Textarea } from './ui/Textarea'

interface TradeFormProps {
  open: boolean
  trade?: TradeWithMetrics | null
  setups: string[]
  onClose: () => void
  /** Resolve when the write finishes; the caller closes the modal on success. */
  onSave: (draft: TradeDraft) => void | Promise<void>
  /** Small print under the form, e.g. where the trade is stored. */
  storageNote?: string
}

interface FormState {
  pair: string
  direction: Direction
  date: string
  session: Session
  entry: string
  stop: string
  takeProfit: string
  exit: string
  lots: string
  riskAmount: string
  setup: string
  notes: string
}

type ErrorKey =
  | 'pair'
  | 'date'
  | 'entry'
  | 'stop'
  | 'takeProfit'
  | 'exit'
  | 'lots'
  | 'riskAmount'
  | 'setup'
  | 'notes'

type Errors = Partial<Record<ErrorKey, string>>

const SESSIONS: Session[] = ['Asia', 'London', 'New York']

function initialState(trade?: TradeWithMetrics | null): FormState {
  if (trade) {
    return {
      pair: trade.pair,
      direction: trade.direction,
      date: toDateTimeInput(new Date(trade.date)),
      session: trade.session,
      entry: String(trade.entry),
      stop: String(trade.stop),
      takeProfit: trade.takeProfit === null ? '' : String(trade.takeProfit),
      exit: String(trade.exit),
      lots: trade.lots.toFixed(2),
      riskAmount: String(trade.riskAmount),
      setup: trade.setup,
      notes: trade.notes,
    }
  }

  return {
    pair: 'EURUSD',
    direction: 'long',
    date: toDateTimeInput(new Date()),
    session: 'London',
    entry: '',
    stop: '',
    takeProfit: '',
    exit: '',
    lots: '1.00',
    riskAmount: '200',
    setup: 'Break & Retest',
    notes: '',
  }
}

function SectionHeading({ index, title }: { index: string; title: string }) {
  return (
    <div className="mb-3 flex items-center gap-2.5">
      <span className="font-mono text-[9px] font-medium text-acid/80">{index}</span>
      <h3 className="font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-fog-400">
        {title}
      </h3>
      <span className="h-px flex-1 bg-white/[0.06]" />
    </div>
  )
}

export function TradeForm({
  open,
  trade,
  setups,
  onClose,
  onSave,
  storageNote = 'Saved locally on this device.',
}: TradeFormProps) {
  const [form, setForm] = useState<FormState>(() => initialState(trade))
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  const pairOptions = useMemo(() => {
    const list = [...COMMON_PAIRS]
    if (form.pair && !list.includes(form.pair)) list.unshift(form.pair)
    return list
  }, [form.pair])

  const setupOptions = useMemo(() => {
    const list = [...new Set([...setups, ...DEMO_SETUPS, 'Break & Retest'])]
    if (form.setup && !list.includes(form.setup)) list.unshift(form.setup)
    return list
  }, [form.setup, setups])

  const entry = Number(form.entry)
  const stop = Number(form.stop)
  const exit = Number(form.exit)
  const risk = Number(form.riskAmount)
  const lots = Number(form.lots)
  const target = Number(form.takeProfit)
  const sign = form.direction === 'long' ? 1 : -1
  const riskDistance = (entry - stop) * sign
  const rewardDistance = (exit - entry) * sign
  const hasMath =
    Number.isFinite(entry) &&
    Number.isFinite(stop) &&
    Number.isFinite(exit) &&
    entry > 0 &&
    stop > 0 &&
    exit > 0 &&
    riskDistance > 0
  const rMultiple = hasMath ? rewardDistance / riskDistance : null
  const pnl = rMultiple !== null && Number.isFinite(risk) && risk > 0 ? rMultiple * risk : null
  const stopDistancePips =
    Number.isFinite(entry) && Number.isFinite(stop) && entry > 0
      ? Math.abs(entry - stop) / pipSize(form.pair || 'EURUSD')
      : null
  const targetR =
    hasMath && Number.isFinite(target) && target > 0
      ? ((target - entry) * sign) / riskDistance
      : null

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => {
      if (!(key in previous)) return previous
      const next = { ...previous }
      delete next[key as ErrorKey]
      return next
    })
  }

  const validate = (): Errors => {
    const next: Errors = {}
    const cleanPair = form.pair.trim().toUpperCase()

    if (!/^[A-Z0-9]{4,12}$/.test(cleanPair)) {
      next.pair = 'Enter a valid symbol, for example EURUSD.'
    }
    if (!form.date || Number.isNaN(new Date(form.date).getTime())) {
      next.date = 'Choose a valid date and time.'
    }
    if (!Number.isFinite(entry) || entry <= 0) {
      next.entry = 'Enter the entry price.'
    }
    if (!Number.isFinite(stop) || stop <= 0) {
      next.stop = 'Enter the stop price.'
    }
    if (!Number.isFinite(exit) || exit <= 0) {
      next.exit = 'Enter the exit price.'
    }
    if (!Number.isFinite(risk) || risk <= 0) {
      next.riskAmount = 'Risk must be greater than zero.'
    }
    if (!Number.isFinite(lots) || lots <= 0) {
      next.lots = 'Lots must be greater than zero.'
    }
    if (!form.setup.trim()) {
      next.setup = 'Choose a setup.'
    }
    if (form.notes.length > 600) {
      next.notes = 'Keep notes under 600 characters.'
    }

    if (Number.isFinite(entry) && entry > 0 && Number.isFinite(stop) && stop > 0) {
      if (form.direction === 'long' && stop >= entry) {
        next.stop = 'For a long, the stop must be below entry.'
      }
      if (form.direction === 'short' && stop <= entry) {
        next.stop = 'For a short, the stop must be above entry.'
      }
    }

    if (form.takeProfit.trim() !== '') {
      if (!Number.isFinite(target) || target <= 0) {
        next.takeProfit = 'Enter a valid target price.'
      } else if (Number.isFinite(entry) && entry > 0) {
        if (form.direction === 'long' && target <= entry) {
          next.takeProfit = 'For a long, the target must be above entry.'
        }
        if (form.direction === 'short' && target >= entry) {
          next.takeProfit = 'For a short, the target must be below entry.'
        }
      }
    }

    return next
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      window.setTimeout(() => {
        formRef.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus()
      }, 0)
      return
    }

    const result = onSave({
      pair: form.pair.trim().toUpperCase(),
      direction: form.direction,
      entry,
      stop,
      exit,
      takeProfit: form.takeProfit.trim() === '' ? null : target,
      lots,
      riskAmount: risk,
      session: form.session,
      setup: form.setup.trim(),
      date: new Date(form.date).toISOString(),
      notes: form.notes.trim(),
    })

    if (result instanceof Promise) {
      setSubmitting(true)
      void result.finally(() => setSubmitting(false))
    }
  }

  const rTone =
    rMultiple === null
      ? 'text-fog-400'
      : rMultiple > 0.01
        ? 'text-mint'
        : rMultiple < -0.01
          ? 'text-coral'
          : 'text-fog-200'

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={trade ? 'Edit trade' : 'Log a trade'}
      description={
        trade
          ? 'Update the execution. All metrics recalculate from the saved prices.'
          : 'Record the execution — R is derived from entry, stop and exit.'
      }
      size="lg"
      bodyClassName="px-5 py-5 sm:px-6"
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="hidden text-[10px] text-fog-500 sm:block">{storageNote}</p>
          <div className="flex w-full justify-end gap-2 sm:w-auto">
            <Button variant="ghost" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" form="trade-form" variant="primary" loading={submitting}>
              <Check className="h-3.5 w-3.5" />
              {trade ? 'Update trade' : 'Save trade'}
            </Button>
          </div>
        </div>
      }
    >
      <form id="trade-form" ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-6">
        <section>
          <SectionHeading index="01" title="Instrument" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Pair" htmlFor="trade-pair" error={errors.pair}>
              <Select
                id="trade-pair"
                data-autofocus
                invalid={Boolean(errors.pair)}
                value={form.pair}
                onChange={(event) => update('pair', event.target.value.toUpperCase())}
              >
                {pairOptions.map((pair) => (
                  <option key={pair} value={pair}>
                    {pair}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Direction">
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-ink-950/60 p-1">
                {(['long', 'short'] as Direction[]).map((direction) => {
                  const active = form.direction === direction
                  const Icon = direction === 'long' ? ArrowUpRight : ArrowDownRight
                  return (
                    <button
                      key={direction}
                      type="button"
                      aria-pressed={active}
                      onClick={() => update('direction', direction)}
                      className={cn(
                        'flex h-8 items-center justify-center gap-1.5 rounded-lg text-[12px] font-medium transition-all duration-200',
                        active
                          ? direction === 'long'
                            ? 'bg-mint/[0.11] text-mint shadow-[0_1px_0_rgba(255,255,255,0.06)_inset]'
                            : 'bg-coral/[0.11] text-coral shadow-[0_1px_0_rgba(255,255,255,0.06)_inset]'
                          : 'text-fog-400 hover:bg-white/[0.035] hover:text-fog-200',
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {direction === 'long' ? 'Long' : 'Short'}
                    </button>
                  )
                })}
              </div>
            </Field>

            <Field label="Date & time" htmlFor="trade-date" error={errors.date}>
              <Input
                id="trade-date"
                type="datetime-local"
                invalid={Boolean(errors.date)}
                value={form.date}
                onChange={(event) => update('date', event.target.value)}
              />
            </Field>

            <Field label="Session" htmlFor="trade-session">
              <Select
                id="trade-session"
                value={form.session}
                onChange={(event) => update('session', event.target.value as Session)}
              >
                {SESSIONS.map((session) => (
                  <option key={session} value={session}>
                    {session}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </section>

        <section>
          <SectionHeading index="02" title="Execution" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label="Entry" htmlFor="trade-entry" error={errors.entry}>
              <Input
                id="trade-entry"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                placeholder="1.08500"
                invalid={Boolean(errors.entry)}
                value={form.entry}
                onChange={(event) => update('entry', event.target.value)}
              />
            </Field>

            <Field label="Stop loss" htmlFor="trade-stop" error={errors.stop}>
              <Input
                id="trade-stop"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                placeholder="1.08200"
                invalid={Boolean(errors.stop)}
                value={form.stop}
                onChange={(event) => update('stop', event.target.value)}
              />
            </Field>

            <Field label="Target" htmlFor="trade-target" error={errors.takeProfit} optional>
              <Input
                id="trade-target"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                placeholder="1.09100"
                invalid={Boolean(errors.takeProfit)}
                value={form.takeProfit}
                onChange={(event) => update('takeProfit', event.target.value)}
              />
            </Field>

            <Field label="Exit" htmlFor="trade-exit" error={errors.exit}>
              <Input
                id="trade-exit"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                placeholder="1.08900"
                invalid={Boolean(errors.exit)}
                value={form.exit}
                onChange={(event) => update('exit', event.target.value)}
              />
            </Field>

            <Field label="Size" htmlFor="trade-lots" error={errors.lots} hint="lots">
              <Input
                id="trade-lots"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                placeholder="1.00"
                invalid={Boolean(errors.lots)}
                value={form.lots}
                onChange={(event) => update('lots', event.target.value)}
              />
            </Field>

            <Field label="Risk" htmlFor="trade-risk" error={errors.riskAmount} hint="USD">
              <Input
                id="trade-risk"
                type="number"
                inputMode="decimal"
                step="1"
                min="0"
                prefix="$"
                placeholder="200"
                invalid={Boolean(errors.riskAmount)}
                value={form.riskAmount}
                onChange={(event) => update('riskAmount', event.target.value)}
              />
            </Field>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-fog-500">
            Risk is the dollar amount at stake. P&L = R multiple × risk.
          </p>
        </section>

        <section>
          <SectionHeading index="03" title="Context" />
          <div className="space-y-3">
            <Field label="Setup" htmlFor="trade-setup" error={errors.setup}>
              <Select
                id="trade-setup"
                invalid={Boolean(errors.setup)}
                value={form.setup}
                onChange={(event) => update('setup', event.target.value)}
              >
                {setupOptions.map((setup) => (
                  <option key={setup} value={setup}>
                    {setup}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              label="Journal note"
              htmlFor="trade-notes"
              error={errors.notes}
              hint={`${form.notes.length}/600`}
              optional
            >
              <Textarea
                id="trade-notes"
                rows={3}
                maxLength={600}
                invalid={Boolean(errors.notes)}
                placeholder="What did you see? How was the execution?"
                value={form.notes}
                onChange={(event) => update('notes', event.target.value)}
              />
            </Field>
          </div>
        </section>

        <div className="relative overflow-hidden rounded-xl border border-white/[0.07] bg-gradient-to-br from-white/[0.035] via-transparent to-transparent p-4">
          <div className="pointer-events-none absolute -right-8 -top-10 h-24 w-24 rounded-full bg-acid/[0.06] blur-2xl" />
          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-acid/80" />
              <span className="eyebrow">Trade math</span>
            </div>
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-fog-500">
              Auto-derived
            </span>
          </div>

          <div className="relative mt-3.5 grid grid-cols-3 gap-3">
            <div>
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-fog-500">
                R multiple
              </span>
              <div className={cn('mt-1.5 text-[21px] font-medium leading-none tracking-[-0.03em] tnum', rTone)}>
                {rMultiple === null ? '—' : formatR(rMultiple)}
              </div>
            </div>
            <div>
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-fog-500">
                P&L
              </span>
              <div className="mt-1.5 text-[21px] font-medium leading-none tracking-[-0.03em] text-fog-200 tnum">
                {pnl === null ? '—' : formatMoney(pnl)}
              </div>
            </div>
            <div>
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-fog-500">
                Stop (pips)
              </span>
              <div className="mt-1.5 text-[21px] font-medium leading-none tracking-[-0.03em] text-fog-200 tnum">
                {stopDistancePips === null || stopDistancePips <= 0
                  ? '—'
                  : stopDistancePips.toFixed(1)}
              </div>
            </div>
          </div>

          {targetR !== null && targetR > 0 ? (
            <div className="relative mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5">
              <span className="text-[10px] text-fog-500">Planned target</span>
              <span className="font-mono text-[10px] text-acid/90 tnum">{formatR(targetR)}</span>
            </div>
          ) : null}

          {!hasMath ? (
            <p className="relative mt-3 border-t border-white/[0.06] pt-2.5 text-[10px] leading-relaxed text-fog-500">
              Enter a valid entry, stop and exit — with the stop on the correct side of
              entry — to calculate R.
            </p>
          ) : null}
        </div>
      </form>
    </Modal>
  )
}
