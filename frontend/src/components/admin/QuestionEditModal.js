import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { bulkImportAdminQuestions, updateAdminQuestion, getApiErrorMessage } from '../../api/api'

const emptyDefaults = () => ({
  questionText: '',
  opt0: '',
  opt1: '',
  opt2: '',
  opt3: '',
  correctAnswer: '',
  explanation: '',
})

const questionFormSchema = z
  .object({
    questionText: z.string(),
    opt0: z.string(),
    opt1: z.string(),
    opt2: z.string(),
    opt3: z.string(),
    correctAnswer: z.string(),
    explanation: z.string(),
  })
  .superRefine((data, ctx) => {
    const qt = data.questionText.trim()
    if (!qt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Question text is required.',
        path: ['questionText'],
      })
    }
    const opts = [data.opt0, data.opt1, data.opt2, data.opt3].map((s) =>
      String(s ?? '').trim()
    )
    if (opts.some((o) => !o)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'All four options are required.',
        path: ['opt0'],
      })
    }
    const ca = String(data.correctAnswer ?? '').trim()
    if (!ca) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please select the correct answer.',
        path: ['correctAnswer'],
      })
    } else if (opts.every((o) => o) && !opts.includes(ca)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Correct answer must exactly match one of the four options.',
        path: ['correctAnswer'],
      })
    }
  })

function QuestionEditModal({ open, mode = 'edit', question, token, onClose, onSaved }) {
  const [saving, setSaving] = useState(false)
  const isAdd = mode === 'add'
  const titleId = isAdd ? 'admin-add-title' : 'admin-edit-title'
  const modalTitle = isAdd ? 'Add question' : 'Edit question'

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(questionFormSchema),
    defaultValues: emptyDefaults(),
  })

  const optVals = useWatch({ control, name: ['opt0', 'opt1', 'opt2', 'opt3'] })
  const correctAnswerWatch = useWatch({ control, name: 'correctAnswer' })

  useEffect(() => {
    if (!open) {
      return
    }
    if (isAdd) {
      reset(emptyDefaults())
      return
    }
    if (!question) {
      return
    }
    const opts = Array.isArray(question.options) ? question.options : ['', '', '', '']
    const trimmed = opts.map((o) => (typeof o === 'string' ? o.trim() : String(o ?? '').trim()))
    let correct = typeof question.correctAnswer === 'string' ? question.correctAnswer.trim() : ''
    if (correct && !trimmed.includes(correct)) {
      correct = trimmed[0] || ''
    }
    reset({
      questionText: question.questionText ?? '',
      opt0: trimmed[0] ?? '',
      opt1: trimmed[1] ?? '',
      opt2: trimmed[2] ?? '',
      opt3: trimmed[3] ?? '',
      correctAnswer: correct,
      explanation: question.explanation ?? '',
    })
  }, [open, isAdd, question, reset])

  useEffect(() => {
    const list = Array.isArray(optVals) ? optVals : ['', '', '', '']
    const trimmed = list.map((s) => String(s ?? '').trim())
    const filled = trimmed.filter((o) => o.length > 0)
    const ca = String(correctAnswerWatch ?? '').trim()
    if (ca && !filled.includes(ca)) {
      setValue('correctAnswer', '', { shouldValidate: false })
    }
  }, [optVals, correctAnswerWatch, setValue])

  if (!open) {
    return null
  }

  const list = Array.isArray(optVals) ? optVals : ['', '', '', '']
  const optionCells = list.map((s) => String(s ?? '').trim())

  const onValidSubmit = async (values) => {
    clearErrors('root')
    if (!isAdd && !question) {
      setError('root', {
        message: 'Question data is missing. Close and try again.',
      })
      return
    }

    const options = [values.opt0, values.opt1, values.opt2, values.opt3].map((s) =>
      typeof s === 'string' ? s.trim() : String(s ?? '').trim()
    )

    setSaving(true)
    try {
      if (isAdd) {
        await bulkImportAdminQuestions(token, [
          {
            questionText: values.questionText.trim(),
            options,
            correctAnswer: values.correctAnswer.trim(),
            explanation: typeof values.explanation === 'string' ? values.explanation.trim() : '',
          },
        ])
      } else {
        const id = String(question._id)
        await updateAdminQuestion(token, id, {
          questionText: values.questionText.trim(),
          options,
          correctAnswer: values.correctAnswer.trim(),
          explanation: typeof values.explanation === 'string' ? values.explanation.trim() : '',
        })
      }
      onSaved?.(isAdd ? 'add' : 'edit')
      onClose?.()
    } catch (err) {
      setError('root', {
        message: getApiErrorMessage(
          err,
          isAdd ? 'Could not add the question. Try again.' : 'Could not save changes. Try again.'
        ),
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-modal-overlay" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div className="admin-modal">
        <div className="admin-modal-header">
          <h3 id={titleId} className="admin-modal-title">
            {modalTitle}
          </h3>
          <button type="button" className="admin-modal-close" onClick={onClose} disabled={saving}>
            ×
          </button>
        </div>
        <form className="admin-modal-body" onSubmit={handleSubmit(onValidSubmit)}>
          {errors.root?.message && (
            <p className="admin-alert admin-alert-error">{errors.root.message}</p>
          )}
          <label className="admin-field">
            <span>Question</span>
            <textarea
              className="admin-input admin-textarea--modal"
              rows={2}
              {...register('questionText')}
              disabled={saving}
            />
            {errors.questionText && (
              <p className="admin-alert admin-alert-error admin-field-error">{errors.questionText.message}</p>
            )}
          </label>
          {errors.opt0 && errors.opt0.message.includes('four options') && (
            <p className="admin-alert admin-alert-error">{errors.opt0.message}</p>
          )}
          <div className="admin-options-grid">
            {['Option A', 'Option B', 'Option C', 'Option D'].map((label, i) => (
              <label key={label} className="admin-field">
                <span>{label}</span>
                <input type="text" className="admin-input" {...register(`opt${i}`)} disabled={saving} />
              </label>
            ))}
          </div>
          <label className="admin-field">
            <span>Correct answer</span>
            <select className="admin-input" {...register('correctAnswer')} disabled={saving}>
              <option value="">Select…</option>
              {optionCells.map((o, i) =>
                o ? (
                  <option key={i} value={o}>
                    {o}
                  </option>
                ) : null
              )}
            </select>
            {errors.correctAnswer && (
              <p className="admin-alert admin-alert-error admin-field-error">{errors.correctAnswer.message}</p>
            )}
          </label>
          <label className="admin-field">
            <span>Explanation</span>
            <textarea
              className="admin-input admin-textarea--modal"
              rows={2}
              {...register('explanation')}
              disabled={saving}
            />
          </label>
          <div className="admin-modal-actions">
            <button type="button" className="admin-btn admin-btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="admin-btn" disabled={saving}>
              {saving ? (isAdd ? 'Adding…' : 'Saving…') : isAdd ? 'Add question' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default QuestionEditModal
