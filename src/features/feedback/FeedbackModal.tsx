import { useState } from 'react'
import { MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Field, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { useSaveUsabilityFeedback } from '@/hooks/useData'
import { cn } from '@/lib/cn'
import { toast } from '@/store/toast'
import { useSession } from '@/store/session'

const RATINGS = [1, 2, 3, 4, 5]

export function FeedbackModal({
  open,
  page,
  onClose,
}: {
  open: boolean
  page: string
  onClose: () => void
}) {
  const user = useSession((s) => s.user)
  const saveFeedback = useSaveUsabilityFeedback()
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  const handleSubmit = async () => {
    const text = comment.trim()
    if (!text) {
      toast.error('Informe um comentário antes de enviar.')
      return
    }

    try {
      await saveFeedback.mutateAsync({
        userId: user?.id ?? 'anon',
        userName: user?.name ?? 'Anônimo',
        page,
        rating,
        comment: text,
      })
      setRating(5)
      setComment('')
      onClose()
      toast.success('Feedback registrado.')
    } catch {
      toast.error('Erro ao registrar feedback.')
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        <span className="inline-flex items-center gap-2">
          <MessageSquare size={18} />
          Avaliar esta tela
        </span>
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={saveFeedback.isPending}>
            {saveFeedback.isPending ? 'Enviando...' : 'Enviar feedback'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Nota">
          <div className="grid grid-cols-5 gap-2">
            {RATINGS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                className={cn(
                  'h-10 rounded-lg border text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300',
                  rating === value
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                )}
                aria-pressed={rating === value}
              >
                {value}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Comentário">
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="O que ficou claro, confuso ou faltando nesta tela?"
            maxLength={600}
          />
        </Field>
      </div>
    </Modal>
  )
}
