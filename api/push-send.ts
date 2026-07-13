import type { IncomingMessage, ServerResponse } from 'node:http'
import webpush from 'web-push'
import { kvGet, kvSet } from '../src/server/kv.js'
import type { PushSummary } from '../src/push/summary'

const SUBSCRIPTION_KEY = 'push:subscription'
const SUMMARY_KEY = 'push:summary'
const NOTIFIED_KEY = 'push:notified'
const REVIEW_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000

interface NotifiedState {
  atRiskDate?: string
  reviewNotifiedAt?: string
}

function todayUTC(): string {
  return new Date().toISOString().slice(0, 10)
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret && req.headers.authorization !== `Bearer ${cronSecret}`) {
    res.writeHead(401, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Unauthorized' }))
    return
  }

  try {
    const subscription = await kvGet<webpush.PushSubscription>(SUBSCRIPTION_KEY)
    const summary = await kvGet<PushSummary>(SUMMARY_KEY)
    if (!subscription || !summary) {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ sent: [] }))
      return
    }

    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT ?? 'mailto:example@example.com',
      process.env.VITE_VAPID_PUBLIC_KEY ?? '',
      process.env.VAPID_PRIVATE_KEY ?? '',
    )

    const notified: NotifiedState = (await kvGet<NotifiedState>(NOTIFIED_KEY)) ?? {}
    const sent: string[] = []
    const today = todayUTC()

    if (summary.atRiskHabitNames.length > 0 && notified.atRiskDate !== today) {
      const names = summary.atRiskHabitNames.join(', ')
      await webpush.sendNotification(
        subscription,
        JSON.stringify({
          title: 'Streak at risk today',
          body: `${names} — check in today to keep this week's streak alive.`,
          tag: 'streak-risk',
        }),
      )
      notified.atRiskDate = today
      sent.push('streak-risk')
    }

    const reviewCooledDown =
      !notified.reviewNotifiedAt || Date.now() - new Date(notified.reviewNotifiedAt).getTime() > REVIEW_COOLDOWN_MS
    if (summary.reviewReady && reviewCooledDown) {
      await webpush.sendNotification(
        subscription,
        JSON.stringify({
          title: 'Weekly review ready',
          body: 'Your AI review of goals, systems, and habits is ready to look at.',
          tag: 'review-ready',
        }),
      )
      notified.reviewNotifiedAt = new Date().toISOString()
      sent.push('review-ready')
    }

    if (sent.length > 0) await kvSet(NOTIFIED_KEY, notified)

    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ sent }))
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'push-send failed', detail: String(err) }))
  }
}
