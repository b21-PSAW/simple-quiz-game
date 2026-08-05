import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { bulkImportAdminQuestions, getApiErrorMessage } from '../../api/api'

const DEFAULT_SAMPLE = `{
  "questions": [
    {
      "questionText": "Sample: which option is correct?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Option A",
      "explanation": "Optional explanation.",
      "active": false
    }
  ]
}`

const bulkImportFormSchema = z.object({
  bulkJson: z.string().min(1, 'Paste JSON first.'),
}).superRefine((data, ctx) => {
  let parsed
  try {
    parsed = JSON.parse(data.bulkJson)
  } catch {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Invalid JSON — check brackets and commas.',
      path: ['bulkJson'],
    })
    return
  }
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.questions)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Body must include a top-level “questions” array.',
      path: ['bulkJson'],
    })
  }
})

function AdminBulkImport({ token, defaultJson = DEFAULT_SAMPLE, onImported }) {
  const [bulkResult, setBulkResult] = useState(null)
  const [bulkError, setBulkError] = useState(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(bulkImportFormSchema),
    defaultValues: { bulkJson: defaultJson },
  })

  const onValidSubmit = async ({ bulkJson }) => {
    setBulkError(null)
    setBulkResult(null)
    const parsed = JSON.parse(bulkJson)
    try {
      const data = await bulkImportAdminQuestions(token, parsed.questions)
      setBulkResult(data)
      onImported?.(data)
    } catch (e) {
      setBulkError(getApiErrorMessage(e, 'Bulk import failed. Check your JSON and try again.'))
    }
  }

  return (
    <article className="admin-card admin-card-accent">
      <div className="admin-card-heading">
        <h2 className="admin-card-title">Bulk import</h2>
        <span className="admin-card-chip">Admin</span>
      </div>
      <p className="admin-card-lead">
        Paste JSON below. Each question needs exactly four options; the correct answer must match one of them. On
        success, the list below refreshes automatically.
      </p>
      <form onSubmit={handleSubmit(onValidSubmit)}>
        <textarea
          className="admin-textarea admin-textarea-elevated"
          spellCheck={false}
          {...register('bulkJson')}
        />
        {errors.bulkJson && <p className="admin-alert admin-alert-error">{errors.bulkJson.message}</p>}
        <div className="admin-card-actions">
          <button type="submit" className="admin-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Importing…' : 'Import questions'}
          </button>
        </div>
      </form>
      {bulkError && <p className="admin-alert admin-alert-error">{bulkError}</p>}
      {bulkResult && (
        <div className="admin-success-banner">
          <span className="admin-success-dot" aria-hidden />
          <div>
            <strong>{bulkResult.message}</strong>
            <p className="admin-success-detail">Added {bulkResult.insertedCount} question(s).</p>
          </div>
        </div>
      )}
    </article>
  )
}

export default AdminBulkImport
