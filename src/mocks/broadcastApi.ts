import { logAudit } from '@/lib/audit'

export type BroadcastChannel = 'database' | 'email'
export type BroadcastStatus = 'QUEUED' | 'SENDING' | 'SENT' | 'FAILED'
export type AudienceKind = 'all' | 'role' | 'users'
/** How the announcement is shown to recipients. Toast is the original
  behaviour; banner is a dismissible strip at the top of the content;
  fullscreen is a SweetAlert-style full-screen alert. */
export type BroadcastDisplay = 'toast' | 'banner' | 'fullscreen'
/** Alert tone — same icon language as the toasts (info blue, success
  green, warning amber, error red). */
export type BroadcastTone = 'info' | 'success' | 'warning' | 'error'

export const BROADCAST_DISPLAY_LABELS: Record<BroadcastDisplay, string> = {
  toast: 'Toast',
  banner: 'Banner',
  fullscreen: 'Full-screen alert',
}

export const BROADCAST_TONE_LABELS: Record<BroadcastTone, string> = {
  info: 'Info',
  success: 'Success',
  warning: 'Warning',
  error: 'Error',
}

export interface BroadcastDelivery {
  userId: string
  name: string
  email: string
  status: 'Delivered' | 'Pending' | 'Failed'
  channel: string
}

export interface Broadcast {
  id: string
  title: string
  message: string
  audienceKind: AudienceKind
  audienceLabel: string
  roles: string[]
  userIds: string[]
  channels: BroadcastChannel[]
  templateId: string | null
  status: BroadcastStatus
  sentAt: string
  display: BroadcastDisplay
  tone: BroadcastTone
}

export interface BroadcastInput {
  title: string
  message: string
  audienceKind: AudienceKind
  roles: string[]
  userIds: string[]
  channels: BroadcastChannel[]
  templateId: string | null
  display: BroadcastDisplay
  tone: BroadcastTone
}

export interface BroadcastTemplate {
  id: string
  name: string
  subject: string
  body: string
}

export const BROADCAST_TEMPLATES: BroadcastTemplate[] = [
  { id: 'maintenance', name: 'Maintenance window', subject: 'Scheduled maintenance on {{date}}', body: '<p>Hi {{name}},</p><p>We will run scheduled maintenance on <strong>{{date}}</strong>. The app may be briefly unavailable.</p><p>Thanks,<br>The Admin Starter team</p>' },
  { id: 'welcome', name: 'Welcome new user', subject: 'Welcome to {{app}}, {{name}}!', body: '<p>Hi {{name}},</p><p>Welcome aboard! Your account ({{email}}) is ready — sign in and explore your dashboard.</p>' },
  { id: 'release', name: 'New release', subject: 'What is new in this release', body: '<p>Hi {{name}},</p><p>A new release is live with faster tables, sticky headers and a new Broadcast page. Take a look when you have a moment.</p>' },
]

export const BROADCAST_VARIABLES = ['{{name}}', '{{email}}', '{{role}}', '{{date}}', '{{app}}'] as const

const STORAGE_KEY = 'asb_broadcasts_v1'

const seedUsers = [
  { id: 'u-1', name: 'Ava Admin', email: 'admin@example.com' },
  { id: 'u-2', name: 'Ben Viewer', email: 'viewer@example.com' },
  { id: 'u-3', name: 'Cara Manager', email: 'cara@example.com' },
  { id: 'u-4', name: 'Dev Editor', email: 'dev@example.com' },
  { id: 'u-5', name: 'Eli Support', email: 'eli@example.com' },
  { id: 'u-6', name: 'Fay Analyst', email: 'fay@example.com' },
]

function deliveriesFor(userIds: string[], failedId?: string): BroadcastDelivery[] {
  return seedUsers
    .filter((u) => userIds.includes(u.id))
    .map((u) => ({ userId: u.id, name: u.name, email: u.email, status: u.id === failedId ? ('Failed' as const) : ('Delivered' as const), channel: 'database + email' }))
}

const seed: Broadcast[] = [
  {
    id: 'b-1', title: 'June maintenance window', message: '<p>Hi {{name}},</p><p>Maintenance on <strong>14 Jun 2026</strong>.</p>',
    audienceKind: 'all', audienceLabel: 'All users', roles: [], userIds: seedUsers.map((u) => u.id), channels: ['database', 'email'], templateId: 'maintenance', status: 'SENT', sentAt: '2026-06-08T09:00:00.000Z',
    display: 'banner', tone: 'info',
  },
  {
    id: 'b-2', title: 'New pricing is live', message: '<p>Hi {{name}},</p><p>Our new pricing is live — see the Pricing block on the Components page.</p>',
    audienceKind: 'role', audienceLabel: 'manager, editor', roles: ['manager', 'editor'], userIds: ['u-3', 'u-4', 'u-5'], channels: ['database'], templateId: null, status: 'SENT', sentAt: '2026-06-05T15:30:00.000Z',
    display: 'fullscreen', tone: 'success',
  },
  {
    id: 'b-3', title: 'Welcome to the new dashboard', message: '<p>Hi {{name}},</p><p>Welcome aboard! Your account is ready.</p>',
    audienceKind: 'users', audienceLabel: '2 users', roles: [], userIds: ['u-2', 'u-6'], channels: ['email'], templateId: 'welcome', status: 'SENT', sentAt: '2026-06-02T11:00:00.000Z',
    display: 'toast', tone: 'info',
  },
]

/** Broadcasts saved before display/tone existed read as the original
  toast behaviour with an info tone. */
function normalize(row: Broadcast): Broadcast {
  return {
    ...row,
    display: row.display ?? 'toast',
    tone: row.tone ?? 'info',
  }
}

function load(): Broadcast[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return (JSON.parse(raw) as Broadcast[]).map(normalize)
  } catch {
    // fall through to seed
  }
  return seed
}

function save(rows: Broadcast[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rows))
  } catch {
    // ignore
  }
}

function delay(ms = 200): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export function renderBroadcast(message: string, recipient: { name: string; email: string; role: string }): string {
  return message
    .replaceAll('{{name}}', recipient.name)
    .replaceAll('{{email}}', recipient.email)
    .replaceAll('{{role}}', recipient.role)
    .replaceAll('{{date}}', new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }))
    .replaceAll('{{app}}', 'Admin Starter')
}

export const broadcastMock = {
  async list(): Promise<Broadcast[]> {
    await delay()
    return [...load()].sort((a, b) => b.sentAt.localeCompare(a.sentAt))
  },
  async create(input: BroadcastInput): Promise<Broadcast> {
    await delay(150)
    const broadcast: Broadcast = {
      id: `b-${Date.now()}`,
      ...input,
      audienceLabel: input.audienceKind === 'all' ? 'All users' : input.audienceKind === 'role' ? input.roles.join(', ') : `${input.userIds.length} users`,
      status: 'QUEUED',
      sentAt: new Date().toISOString(),
    }
    const rows = [broadcast, ...load()]
    save(rows)
    logAudit('Create', `Broadcast — ${broadcast.title}`)
    return broadcast
  },
  async setStatus(id: string, status: BroadcastStatus): Promise<void> {
    await delay(60)
    save(load().map((b) => (b.id === id ? { ...b, status } : b)))
  },
  async remove(id: string): Promise<void> {
    await delay(120)
    const found = load().find((b) => b.id === id)
    save(load().filter((b) => b.id !== id))
    if (found) logAudit('Delete', `Broadcast — ${found.title}`)
  },
  deliveries(broadcast: Broadcast): BroadcastDelivery[] {
    const failedId = broadcast.id === 'b-1' ? 'u-5' : broadcast.id === 'b-3' ? 'u-2' : undefined
    const pending = broadcast.status !== 'SENT'
    return deliveriesFor(broadcast.userIds, failedId).map((d) => ({ ...d, status: pending ? ('Pending' as const) : d.status }))
  },
}
