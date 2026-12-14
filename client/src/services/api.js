const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request(path, { method = 'GET', body } = {}) {
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(
      'Unable to reach the server. Check that the backend is running and VITE_API_URL is correct.',
      0,
    )
  }

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    const message =
      (data && typeof data === 'object' && (data.message || data.error)) ||
      (response.status >= 500
        ? 'The server encountered an error. Please try again shortly.'
        : `Request failed with status ${response.status}.`)
    throw new ApiError(message, response.status)
  }

  return data
}

function unwrapList(data) {
  if (Array.isArray(data)) return data
  if (data && typeof data === 'object') {
    for (const key of ['leaves', 'data', 'items', 'results']) {
      if (Array.isArray(data[key])) return data[key]
    }
  }
  return []
}

export async function getLeaves() {
  return unwrapList(await request('/api/leaves'))
}

export function createLeave(payload) {
  return request('/api/leaves', { method: 'POST', body: payload })
}

export function updateLeaveStatus(id, status) {
  return request(`/api/leaves/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: { status },
  })
}
