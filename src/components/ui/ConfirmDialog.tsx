import { AlertTriangle, RotateCcw, Trash2 } from 'lucide-react'
import { Modal } from './Modal'
import { Button } from './Button'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'danger' | 'default'
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const Icon = tone === 'danger' ? Trash2 : RotateCcw

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      size="sm"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            size="sm"
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="flex gap-3.5">
        <div
          className={
            tone === 'danger'
              ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-coral/20 bg-coral/[0.08] text-coral'
              : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-acid/20 bg-acid/[0.08] text-acid'
          }
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="pt-0.5">
          <p className="text-[13px] leading-relaxed text-fog-300">{description}</p>
          {tone === 'danger' ? (
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-fog-500">
              <AlertTriangle className="h-3 w-3" />
              This action can’t be undone.
            </p>
          ) : null}
        </div>
      </div>
    </Modal>
  )
}
