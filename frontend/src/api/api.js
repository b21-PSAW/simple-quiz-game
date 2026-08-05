export const TOKEN_KEY = 'quiz_token'

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const msg = error instanceof Error ? error.message : String(error ?? '')
  const trimmed = msg.trim()
  return trimmed || fallback
}

function backendMessageFromPayload(payload, response) {
  if (!payload || typeof payload !== 'object') return null
  const e = payload.error
  if (typeof e === 'string' && e.trim()) return e.trim()
  if (e != null && typeof e !== 'string') {
    try {
      const s = JSON.stringify(e)
      if (s && s !== '{}') return s
    } catch {

    }
  }
  const m = payload.message
  if (typeof m === 'string' && m.trim()) return m.trim()
  if (!response.ok && response.status === 422) return 'Validation failed.'
  return null
}

function createRequestError(message, response) {
  const error = new Error(message)
  error.status = response.status
  return error
}

const parseResponse = async (response) => {
  const rawText = await response.text()
  let payload = null

  if (rawText) {
    try {
      payload = JSON.parse(rawText)
    } catch {
      payload = null
    }
  }

  const backendMsg = backendMessageFromPayload(payload, response)

  const okPayload = payload && payload.success === true
  if (response.ok && okPayload) {
    return payload.data
  }

  if (backendMsg) {
    throw createRequestError(backendMsg, response)
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw createRequestError(
        'Your session expired or you are not signed in. Please log in again.',
        response
      )
    }
    if (response.status === 403) {
      throw createRequestError('You do not have permission for this action.', response)
    }
    if (response.status === 404) {
      throw createRequestError('Resource not found.', response)
    }
    if (response.status === 429) {
        throw createRequestError(backendMsg || 'Too many requests. Please try again later.', response)
    }
    if (response.status >= 500) {
      throw createRequestError('The server had a problem. Try again later.', response)
    }
    const hint = response.statusText || `HTTP ${response.status}`
    throw createRequestError(
      rawText && !payload
        ? `Server returned a non-JSON response (${hint}).`
        : `Request failed (${hint}).`,
      response
    )
  }

  if (payload && payload.success === false) {
    throw createRequestError('Request was not successful.', response)
  }

  throw createRequestError('Unexpected response from server.', response)
}

const request = async (url, options = {}) => {
  let response
  try {
    response = await fetch(url, options)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    const isNetwork =
      err instanceof TypeError ||
      /failed to fetch|networkerror|load failed|network request failed/i.test(msg)
    if (isNetwork) {
      throw new Error(
        'Cannot reach the API. Start the backend (e.g. npm run dev in /backend) and try again.'
      )
    }
    throw err instanceof Error ? err : new Error(String(err))
  }

  try {
    return await parseResponse(response)
  } catch (err) {
    if (err instanceof Error && err.message) {
      throw err
    }
    throw new Error(String(err))
  }
}

export const registerUser = (payload) =>
  request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

export const loginUser = (payload) =>
  request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

export const getCurrentUser = (token) =>
  request('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })

const authHeaders = (token, json = false) =>
  ({
    Authorization: `Bearer ${token}`,
    ...(json ? { 'Content-Type': 'application/json' } : {}),
  })

const ADMIN_QUESTIONS = '/api/admin/questions'

const paginationQuery = ({ page = 1, pageSize = 10 } = {}) =>
  new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  }).toString()

export const getAdminQuestions = (token, pagination = {}) =>
  request(`${ADMIN_QUESTIONS}?${paginationQuery(pagination)}`, {
    headers: authHeaders(token),
  })

export const patchQuestionActive = (token, id, active) =>
  request(`${ADMIN_QUESTIONS}/${encodeURIComponent(id)}/active`, {
    method: 'PATCH',
    headers: authHeaders(token, true),
    body: JSON.stringify({ active }),
  })

export const bulkImportAdminQuestions = (token, questions) =>
  request(`${ADMIN_QUESTIONS}/bulk-import`, {
    method: 'POST',
    headers: authHeaders(token, true),
    body: JSON.stringify({ questions }),
  })

export const updateAdminQuestion = (token, id, payload) =>
  request(`${ADMIN_QUESTIONS}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: authHeaders(token, true),
    body: JSON.stringify(payload),
  })

export const deleteAdminQuestions = (token, ids) =>
  request(`${ADMIN_QUESTIONS}/bulk-delete`, {
    method: 'DELETE',
    headers: authHeaders(token, true),
    body: JSON.stringify({ ids }),
  })

export const getQuizQuestions = (token, { allowShortQuiz = false } = {}) =>
  request(`/api/quiz/questions${allowShortQuiz ? '?allowShortQuiz=true' : ''}`, {
    headers: authHeaders(token),
  })

export const submitQuiz = (token, answers) =>
  request('/api/quiz/submit', {
    method: 'POST',
    headers: authHeaders(token, true),
    body: JSON.stringify({ answers }),
  })

export const getMyAttempts = (token, pagination = {}) =>
  request(`/api/quiz/attempts?${paginationQuery(pagination)}`, {
    headers: authHeaders(token),
  })

export const getAttemptById = (token, attemptId) =>
  request(`/api/quiz/attempts/${encodeURIComponent(attemptId)}`, {
    headers: authHeaders(token),
  })

export const getLeaderboard = (token) =>
  request('/api/quiz/leaderboard', {
    headers: authHeaders(token),
  })
