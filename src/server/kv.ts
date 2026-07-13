function config(): { baseUrl: string; token: string } {
  const baseUrl = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!baseUrl || !token) throw new Error('Upstash env vars are not configured (UPSTASH_REDIS_REST_URL/TOKEN)')
  return { baseUrl, token }
}

export async function kvGet<T>(key: string): Promise<T | null> {
  const { baseUrl, token } = config()
  const res = await fetch(`${baseUrl}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const { result } = (await res.json()) as { result: string | null }
  return result ? (JSON.parse(result) as T) : null
}

export async function kvSet(key: string, value: unknown): Promise<void> {
  const { baseUrl, token } = config()
  await fetch(`${baseUrl}/set/${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'text/plain' },
    body: JSON.stringify(value),
  })
}
