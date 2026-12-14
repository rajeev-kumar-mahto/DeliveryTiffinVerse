import { logAudit } from '@/lib/audit'

export const WEBHOOK_EVENTS = ['user.created', 'user.updated', 'user.deleted', 'product.created', 'product.updated', 'broadcast.sent', 'export.ready'] as const
export type WebhookEvent = (typeof WEBHOOK_EVENTS)[number]

export interface WebhookDelivery {
  id: string
  at: string
  event: string
  status: number
  ms: number
}

export interface Webhook {
  id: string
  url: string
  events: WebhookEvent[]
  secret: string
  enabled: boolean
  createdAt: string
  deliveries: WebhookDelivery[]
}

const STORAGE_KEY = 'asb_webhooks_v1'

const seed: Webhook[] = [
  {
    id: 'w-1', url: 'https://hooks.example.com/admin-starter', events: ['user.created', 'user.deleted', 'broadcast.sent'], secret: 'whsec_9f2c71ad', enabled: true, createdAt: '2026-05-20T10:00:00.000Z',
    deliveries: [
      { id: 'd-1', at: '2026-06-09T18:22:00.000Z', event: 'broadcast.sent', status: 200, ms: 184 },
      { id: 'd-2', at: '2026-06-08T09:01:00.000Z', event: 'user.created', status: 200, ms: 210 },
      { id: 'd-3', at: '2026-06-05T15:31:00.000Z', event: 'user.deleted', status: 500, ms: 1204 },
    ],
  },
  {
    id: 'w-2', url: 'https://events.example.org/inbox', events: ['product.created', 'product.updated', 'export.ready'], secret: 'whsec_3b90c41e', enabled: false, createdAt: '2026-04-11T16:40:00.000Z',
    deliveries: [{ id: 'd-4', at: '2026-06-01T12:00:00.000Z', event: 'export.ready', status: 200, ms: 96 }],
  },
]

function load(): Webhook[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Webhook[]
  } catch {
    // fall through
  }
  return seed
}

function save(rows: Webhook[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rows))
  } catch {
    // ignore
  }
}

function delay(ms = 200): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export const webhooksMock = {
  async list(): Promise<Webhook[]> {
    await delay()
    return [...load()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
  async create(input: { url: string; events: WebhookEvent[]; secret: string }): Promise<Webhook> {
    await delay(200)
    const hook: Webhook = { id: `w-${Date.now()}`, ...input, enabled: true, createdAt: new Date().toISOString(), deliveries: [] }
    save([hook, ...load()])
    logAudit('Create', `Webhook — ${input.url}`)
    return hook
  },
  async toggle(id: string, enabled: boolean): Promise<void> {
    await delay(120)
    save(load().map((w) => (w.id === id ? { ...w, enabled } : w)))
  },
  async remove(id: string): Promise<void> {
    await delay(120)
    const found = load().find((w) => w.id === id)
    save(load().filter((w) => w.id !== id))
    if (found) logAudit('Delete', `Webhook — ${found.url}`)
  },
  /** Mock test ping: appends a delivery row (usually 200, sometimes 500). */
  async testPing(id: string): Promise<WebhookDelivery> {
    await delay(500)
    const ok = Math.random() > 0.2
    const delivery: WebhookDelivery = { id: `d-${Date.now()}`, at: new Date().toISOString(), event: 'test.ping', status: ok ? 200 : 500, ms: 80 + Math.floor(Math.random() * 400) }
    save(load().map((w) => (w.id === id ? { ...w, deliveries: [delivery, ...w.deliveries].slice(0, 20) } : w)))
    return delivery
  },
}
