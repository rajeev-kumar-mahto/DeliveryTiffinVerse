export interface EmailAttachment {
  name: string
  /** Display size, e.g. "96 KB". */
  size: string
  /** Numeric size in bytes. */
  bytes: number
  kind: string
  /** Data URL with the real file bytes, set for files attached in the composer. */
  dataUrl?: string
}

export type EmailCategory = 'primary' | 'social' | 'promotions'

/** 'starred' is a virtual folder — it is derived from the starred flag, never stored. */
export type EmailFolder =
  | 'inbox'
  | 'sent'
  | 'drafts'
  | 'snoozed'
  | 'archive'
  | 'trash'

export const EMAIL_FOLDERS: EmailFolder[] = [
  'inbox',
  'sent',
  'drafts',
  'snoozed',
  'archive',
  'trash',
]

export interface EmailMessage {
  id: string
  folder: EmailFolder
  from: string
  to: string
  cc?: string
  bcc?: string
  subject: string
  body: string
  at: string
  read: boolean
  starred: boolean
  important?: boolean
  category?: EmailCategory
  labels: string[]
  attachments?: EmailAttachment[]
  threadId?: string
  /** Set when a message was scheduled instead of sent straight away. */
  scheduledFor?: string
  /** Set while the message sits in Snoozed; cleared on unsnooze. */
  snoozedUntil?: string | null
}

export interface EmailLabel {
  name: string
  color: string
}

export interface EmailSignature {
  name: string
  title: string
  /** Rich-text HTML appended below the composer body on send. */
  html: string
  enabled: boolean
}

export function defaultEmailSignature(name: string, email: string): EmailSignature {
  return {
    name,
    title: 'Admin',
    html: `<p>Best regards,<br>${name}<br>Admin<br>${email}</p>`,
    enabled: true,
  }
}

const LABEL_PALETTE = [
  '#1F2937',
  '#2563EB',
  '#7C3AED',
  '#DB2777',
  '#16A34A',
  '#EA580C',
  '#0891B2',
  '#CA8A04',
]

const SEED_LABELS: EmailLabel[] = [
  { name: 'Welcome', color: '#1F2937' },
  { name: 'Orders', color: '#16A34A' },
  { name: 'Reports', color: '#2563EB' },
  { name: 'Release', color: '#7C3AED' },
  { name: 'Finance', color: '#0891B2' },
  { name: 'Hiring', color: '#DB2777' },
  { name: 'Support', color: '#EA580C' },
  { name: 'Newsletter', color: '#CA8A04' },
  { name: 'Community', color: '#2563EB' },
  { name: 'Events', color: '#7C3AED' },
  { name: 'Offers', color: '#EA580C' },
  { name: 'Products', color: '#16A34A' },
  { name: 'Scheduled', color: '#71717A' },
]

function tomorrowAtNine(): Date {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  date.setHours(9, 0, 0, 0)
  return date
}

const seed: EmailMessage[] = [
  { id: 'e-1', folder: 'inbox', from: 'Ava Admin', to: 'you@example.com', subject: 'Welcome to the starter', body: '<p>Hi! This starter ships with auth, tables, charts and a full component library. Try the <strong>command palette</strong> with Cmd+K, and open Settings to pick a theme, density and sidebar style.</p><p>The Users and Products pages are the best place to start — both support search, bulk actions, export and saved views.</p>', at: '2026-06-10T10:20:00.000Z', read: false, starred: true, important: true, category: 'primary', labels: ['Welcome'] },
  { id: 'e-7', folder: 'inbox', from: 'Priya Sharma', to: 'you@example.com', subject: 'Order #4821 — dispatch delayed by a day', body: '<p>Hi, the warehouse flagged a stock shortfall on two lines in order #4821, so dispatch slips from today to tomorrow morning. The customer has been told and is fine with the new date.</p><p>Please confirm the revised invoice once accounts re-issues it — the totals change by the two back-ordered lines only.</p>', at: '2026-06-10T09:05:00.000Z', read: false, starred: false, important: true, category: 'primary', labels: ['Orders'], attachments: [{ name: 'dispatch-note-4821.pdf', size: '96 KB', bytes: 98304, kind: 'pdf' }], threadId: 't-order-4821' },
  { id: 'e-2', folder: 'inbox', from: 'Cara Manager', to: 'you@example.com', subject: 'Users export is ready', body: '<p>The users export finished. You can download it as CSV, XLSX or PDF from the Users page.</p><p>It covers all 48 active users with their roles and last-login dates. The file is attached here too, in case the export job history has already rolled over.</p>', at: '2026-06-09T15:02:00.000Z', read: false, starred: false, category: 'primary', labels: ['Reports'], attachments: [{ name: 'users-export-2026-06-09.xlsx', size: '84 KB', bytes: 86016, kind: 'excel' }] },
  { id: 'e-10', folder: 'inbox', from: 'Dev Editor', to: 'you@example.com', cc: 'cara@example.com', subject: 'Release v1.2 — scope freeze on Friday', body: '<p>Release v1.2 scope freezes this Friday at noon. Anything not merged by then moves to v1.3, no exceptions — the freeze is what kept v1.1 on schedule.</p><p>Still open: the bulk-import validation pass and the saved-views polish. Please reply with your go / no-go for both by Thursday.</p>', at: '2026-06-09T10:00:00.000Z', read: false, starred: false, important: true, category: 'primary', labels: ['Release'], threadId: 't-release-112' },
  { id: 'e-11', folder: 'inbox', from: 'Cara Manager', to: 'you@example.com', cc: 'dev@example.com', subject: 'Re: Release v1.2 — scope freeze on Friday', body: '<p>Go for the bulk-import validation pass — the CSV error reporting is done and tested. No-go on saved-views polish for now; the chooser still needs the sticky-column fix, and I would rather ship it in v1.3 than rush it.</p><p>Scope sheet is attached with the two items marked. Let me know if you disagree before Thursday.</p>', at: '2026-06-09T13:30:00.000Z', read: true, starred: false, category: 'primary', labels: ['Release'], attachments: [{ name: 'release-1-2-scope.docx', size: '64 KB', bytes: 65536, kind: 'word' }], threadId: 't-release-112' },
  { id: 'e-13', folder: 'inbox', from: 'Priya Sharma', to: 'you@example.com', subject: 'Re: Order #4821 — dispatch delayed by a day', body: '<p>Accounts re-issued the invoice — the revised total is attached. The two back-ordered lines ship separately next week at no extra delivery charge.</p><p>Dispatch is confirmed for tomorrow 09:00. I will send the tracking number once the courier scans the parcel.</p>', at: '2026-06-10T16:40:00.000Z', read: true, starred: false, category: 'primary', labels: ['Orders', 'Finance'], attachments: [{ name: 'revised-invoice-4821.pdf', size: '118 KB', bytes: 120832, kind: 'pdf' }], threadId: 't-order-4821' },
  { id: 'e-3', folder: 'inbox', from: 'Dev Editor', to: 'you@example.com', subject: 'Release v1.1 notes', body: '<p>Release v1.1 adds the Tabler design, virtual lists and the export jobs queue.</p><p>Upgrade notes: run the migrations first, then clear the cached role grants — the new permissions are seeded on boot and stale grants hide them until the cache is refreshed.</p>', at: '2026-06-08T11:40:00.000Z', read: true, starred: false, category: 'primary', labels: ['Release'] },
  { id: 'e-6', folder: 'inbox', from: 'Fay Analyst', to: 'you@example.com', subject: 'Q2 numbers look good', body: '<p>Revenue is up 18% this quarter. Charts are on the dashboard.</p><p>The lift comes from the new product lines added in May, not from price changes — average order value is flat while order count is up 22%. Full breakdown is in the attached summary.</p>', at: '2026-06-05T08:30:00.000Z', read: true, starred: true, category: 'primary', labels: ['Reports'], attachments: [{ name: 'q2-revenue-summary.pdf', size: '212 KB', bytes: 217088, kind: 'pdf' }] },
  { id: 'e-18', folder: 'inbox', from: 'Nisha Verma', to: 'you@example.com', cc: 'cara@example.com', subject: 'Q3 hiring plan — two roles to approve', body: '<p>We need your sign-off on two hires for Q3: a support engineer and a QA analyst. Job descriptions are attached, and both roles fit inside the approved headcount budget.</p><p>Interviews start next Monday if you approve by Friday. The support role is the urgent one — the queue is already at 40 open tickets.</p>', at: '2026-06-10T08:15:00.000Z', read: false, starred: false, important: true, category: 'primary', labels: ['Hiring'], attachments: [{ name: 'q3-hiring-plan.pdf', size: '142 KB', bytes: 145408, kind: 'pdf' }], threadId: 't-hiring-q3' },
  { id: 'e-20', folder: 'inbox', from: 'Nisha Verma', to: 'you@example.com', cc: 'cara@example.com', subject: 'Re: Q3 hiring plan — two roles to approve', body: '<p>Thanks — support engineer approved, QA analyst to follow once the budget review lands on Thursday.</p><p>I have posted the support role and the first screening calls are booked for Monday morning. I will share the shortlist by Wednesday.</p>', at: '2026-06-10T14:50:00.000Z', read: true, starred: false, category: 'primary', labels: ['Hiring'], threadId: 't-hiring-q3' },
  { id: 'e-21', folder: 'inbox', from: 'Ravi Kumar', to: 'you@example.com', subject: 'May expense claims — approval needed', body: '<p>Four expense claims from May are waiting on your approval: travel for the warehouse visit, two client lunches and a software subscription renewal.</p><p>Nothing is over policy. The oldest claim is 12 days old, so please approve by tomorrow to stay inside the 15-day window.</p>', at: '2026-06-09T16:20:00.000Z', read: false, starred: false, category: 'primary', labels: ['Finance'] },
  { id: 'e-22', folder: 'inbox', from: 'Support Desk', to: 'you@example.com', subject: 'Ticket #1184 resolved — password reset loop', body: '<p>Ticket #1184 is resolved. The password reset loop was caused by an expired token being cached on the login page — clearing the cached token fixes it.</p><p>The customer confirmed they can sign in again. Closing this ticket; the fix is in the v1.2 scope sheet.</p>', at: '2026-06-08T13:45:00.000Z', read: true, starred: false, category: 'primary', labels: ['Support'] },
  { id: 'e-23', folder: 'inbox', from: 'Design Weekly', to: 'you@example.com', subject: 'This week: dense tables that still read well', body: '<p>Sticky headers, sticky first columns and a 13px base size — the three things that keep a dense admin table readable without feeling cramped.</p><p>Also inside: why zebra striping hurts more than it helps, and a checklist for dark-mode contrast on data tables.</p>', at: '2026-06-10T07:00:00.000Z', read: false, starred: false, category: 'social', labels: ['Newsletter'] },
  { id: 'e-24', folder: 'inbox', from: 'Community Digest', to: 'you@example.com', subject: '3 people replied to your thread on saved views', body: '<p>Meera, Jonas and Ana replied to your thread about saved views in dense tables.</p><p>Meera shared a column-chooser pattern that remembers per-user choices — the top reply this week, with 28 upvotes.</p>', at: '2026-06-09T08:10:00.000Z', read: true, starred: false, category: 'social', labels: ['Community'] },
  { id: 'e-25', folder: 'snoozed', from: 'Webinar Team', to: 'you@example.com', subject: 'You are invited: Admin dashboards that scale — Thursday 4pm', body: '<p>Join us on Thursday at 4pm for a live walkthrough of admin dashboards that stay fast with thousands of rows: virtual lists, server-side search and export queues.</p><p>The session is 45 minutes with questions at the end. A recording goes to everyone who registers, whether you attend or not.</p>', at: '2026-06-07T12:30:00.000Z', read: true, starred: false, category: 'social', labels: ['Events'], snoozedUntil: tomorrowAtNine().toISOString() },
  { id: 'e-26', folder: 'inbox', from: 'CloudHost', to: 'you@example.com', subject: 'Save 20% on annual hosting — this week only', body: '<p>Switch to annual billing before Sunday and save 20% on your current hosting plan. Your renewal date and plan stay exactly the same.</p><p>No action needed if you are happy on monthly billing — this offer is only for annual switchers.</p>', at: '2026-06-10T06:30:00.000Z', read: false, starred: false, category: 'promotions', labels: ['Offers'] },
  { id: 'e-27', folder: 'inbox', from: 'Office Supplies Co.', to: 'you@example.com', subject: 'Back in stock: the notebooks your team keeps asking for', body: '<p>The A5 dot-grid notebooks are back in stock, with 10% off orders of 20 or more until the end of the month.</p><p>Free delivery on orders over ₹999. Reply to this email if you want us to hold 30 units for the office.</p>', at: '2026-06-06T09:45:00.000Z', read: true, starred: false, category: 'promotions', labels: ['Offers'] },
  { id: 'e-8', folder: 'sent', from: 'You', to: 'priya@example.com', subject: 'Re: Order #4821 — dispatch delayed by a day', body: '<p>Thanks Priya — tomorrow morning works. Please send the revised invoice as soon as accounts re-issues it so I can confirm the totals before dispatch.</p>', at: '2026-06-10T11:20:00.000Z', read: true, starred: false, category: 'primary', labels: ['Orders'], threadId: 't-order-4821' },
  { id: 'e-12', folder: 'sent', from: 'You', to: 'team@example.com', cc: 'cara@example.com', subject: 'Re: Release v1.2 — scope freeze on Friday', body: '<p>Agreed on both calls — bulk-import validation ships in v1.2, saved-views polish moves to v1.3. I will update the release notes and the scope sheet today.</p>', at: '2026-06-09T15:45:00.000Z', read: true, starred: false, category: 'primary', labels: ['Release'], threadId: 't-release-112' },
  { id: 'e-19', folder: 'sent', from: 'You', to: 'nisha@example.com', cc: 'cara@example.com', subject: 'Re: Q3 hiring plan — two roles to approve', body: '<p>Approved for the support engineer — go ahead and post it. Hold the QA analyst until the budget review on Thursday, then I will confirm the same day.</p><p>Please keep the interview panel to three people so we can move fast on the shortlist.</p>', at: '2026-06-10T12:05:00.000Z', read: true, starred: false, category: 'primary', labels: ['Hiring'], threadId: 't-hiring-q3' },
  { id: 'e-14', folder: 'sent', from: 'You', to: 'team@example.com', subject: 'June product catalogue — new lines added', body: '<p>Team — the June catalogue is live with the three new product lines we approved last week. Prices and stock levels are final, and the catalogue PDF is attached.</p><p>Please check your own listings against it and flag anything that still shows the old May pricing before Friday.</p>', at: '2026-06-08T09:12:00.000Z', read: true, starred: false, category: 'primary', labels: ['Products'], attachments: [{ name: 'june-catalogue.pdf', size: '1.2 MB', bytes: 1258291, kind: 'pdf' }] },
  { id: 'e-4', folder: 'sent', from: 'You', to: 'team@example.com', subject: 'Weekly summary', body: '<p>Team — this week we shipped the new starter. Dashboard, users and products are live.</p><p>Next week: email threads and the reports page. Please keep the demo data tidy — delete any test rows you created before Friday.</p>', at: '2026-06-07T09:12:00.000Z', read: true, starred: false, category: 'primary', labels: [] },
  { id: 'e-5', folder: 'drafts', from: 'You', to: 'cara@example.com', subject: 'Draft: onboarding plan', body: '<p>Draft — onboarding plan for new users.</p><p>Steps: account setup, role assignment, a walkthrough of Users and Products, then a first export. Still to add: who runs the walkthrough each week.</p>', at: '2026-06-06T14:00:00.000Z', read: true, starred: false, labels: [] },
  { id: 'e-15', folder: 'drafts', from: 'You', to: 'team@example.com', subject: 'Draft: July release notes', body: '<p>Draft — July release notes. Headline items: email threads, the reports page, and the saved-views polish that slipped out of v1.2.</p><p>Still to confirm: the exact freeze date and whether the export-jobs queue changes need a migration note.</p>', at: '2026-06-05T17:20:00.000Z', read: true, starred: false, labels: ['Release'] },
  { id: 'e-16', folder: 'archive', from: 'Dev Editor', to: 'you@example.com', subject: 'April release retrospective', body: '<p>The April release retrospective is archived here for reference. What worked: the scope freeze and the daily export-job checks. What did not: the late theme change, which cost us two days of screenshot rework.</p><p>Agreed action: no visual changes after scope freeze, and every release gets a written rollback plan before it ships.</p>', at: '2026-05-02T10:00:00.000Z', read: true, starred: false, category: 'primary', labels: ['Release'] },
  { id: 'e-28', folder: 'archive', from: 'Fay Analyst', to: 'you@example.com', subject: 'Q1 numbers — archived copy', body: '<p>Archived copy of the Q1 summary. Revenue was up 9% that quarter, driven by the February promotion rather than new product lines.</p><p>Kept here for year-on-year comparison when the Q2 report is finalised.</p>', at: '2026-04-15T09:30:00.000Z', read: true, starred: false, category: 'primary', labels: ['Reports'], attachments: [{ name: 'q1-revenue-summary.pdf', size: '198 KB', bytes: 202752, kind: 'pdf' }] },
  { id: 'e-29', folder: 'trash', from: 'Prize Draw Team', to: 'you@example.com', subject: 'You won! Claim your prize now', body: '<p>Congratulations! You have been selected to claim a prize. Click the link below and confirm your details within 24 hours.</p><p>This message was reported as spam and moved here.</p>', at: '2026-06-09T11:11:00.000Z', read: false, starred: false, category: 'promotions', labels: [] },
  { id: 'e-17', folder: 'trash', from: 'Old Supplier', to: 'you@example.com', subject: 'Old supplier quote — superseded', body: '<p>This quote was superseded by the June catalogue pricing. Kept in Trash for reference only — do not use these rates for new orders.</p>', at: '2026-04-20T09:00:00.000Z', read: true, starred: false, category: 'primary', labels: ['Orders'] },
  { id: 'e-30', folder: 'trash', from: 'Old Newsletter', to: 'you@example.com', subject: 'Weekly deals — May edition', body: '<p>May deals round-up. Superseded by the June catalogue — kept in Trash for reference only.</p>', at: '2026-05-01T08:00:00.000Z', read: true, starred: false, category: 'promotions', labels: ['Offers'] },
]

/** Bumped from v3: messages gained snoozedUntil + attachment bytes/dataUrl,
 *  the Spam folder was removed, and labels moved to their own catalogue. */
const KEY = 'asb_mock_emails_v4'
const LABELS_KEY = 'asb_mock_email_labels_v1'
const SIGNATURE_KEY = 'asb_mock_email_signature_v1'

function load(): EmailMessage[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as EmailMessage[]
      // Tolerate rows written by the older shape (no bytes on attachments).
      return parsed.map((m) => ({
        ...m,
        folder: m.folder === ('spam' as EmailFolder) ? 'trash' : m.folder,
        attachments: m.attachments?.map((a) => ({
          ...a,
          bytes: a.bytes ?? 0,
        })),
      }))
    }
  } catch {
    // fall through to seed
  }
  return seed
}

function save(messages: EmailMessage[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(messages))
  } catch {
    // storage unavailable; changes still apply in memory
  }
}

let messages = load()

function loadLabels(): EmailLabel[] {
  try {
    const raw = localStorage.getItem(LABELS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as EmailLabel[]
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // fall through to seed
  }
  return SEED_LABELS
}

function saveLabels(labels: EmailLabel[]): void {
  try {
    localStorage.setItem(LABELS_KEY, JSON.stringify(labels))
  } catch {
    // ignore
  }
}

let labels = loadLabels()

function delay(ms = 200): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export interface SendInput {
  to: string
  cc?: string
  bcc?: string
  subject: string
  body: string
  attachments?: EmailAttachment[]
  /** When set, the message is saved as a scheduled draft instead of sent. */
  scheduledFor?: string
  /** Replies keep the original thread; a fresh compose gets a new one. */
  threadId?: string
}

export const emailMock = {
  async list(folder: string, search: string): Promise<EmailMessage[]> {
    await delay()
    const q = search.trim().toLowerCase()
    // Search matches across a thread: a hit in any message of a thread
    // surfaces the folder's messages of that thread too.
    const threadHit = new Set<string>()
    if (q) {
      for (const m of messages) {
        if (
          m.threadId &&
          (m.subject.toLowerCase().includes(q) ||
            m.from.toLowerCase().includes(q) ||
            m.to.toLowerCase().includes(q) ||
            m.body.toLowerCase().includes(q))
        ) {
          threadHit.add(m.threadId)
        }
      }
    }
    return messages
      .filter((m) => {
        if (folder === 'starred') return m.starred && m.folder !== 'trash'
        return m.folder === folder
      })
      .filter(
        (m) =>
          !q ||
          m.subject.toLowerCase().includes(q) ||
          m.from.toLowerCase().includes(q) ||
          m.to.toLowerCase().includes(q) ||
          m.body.toLowerCase().includes(q) ||
          (m.threadId !== undefined && threadHit.has(m.threadId)),
      )
      .sort((a, b) => b.at.localeCompare(a.at))
  },
  async thread(threadId: string): Promise<EmailMessage[]> {
    await delay()
    return messages
      .filter((m) => m.threadId === threadId)
      .sort((a, b) => a.at.localeCompare(b.at))
  },
  async send(input: SendInput): Promise<EmailMessage> {
    await delay()
    const scheduled = Boolean(input.scheduledFor)
    const message: EmailMessage = {
      id: `e-${Date.now()}`,
      folder: scheduled ? 'drafts' : 'sent',
      from: 'You',
      to: input.to,
      cc: input.cc || undefined,
      bcc: input.bcc || undefined,
      subject: input.subject,
      body: input.body,
      at: new Date().toISOString(),
      read: true,
      starred: false,
      category: 'primary',
      labels: scheduled ? ['Scheduled'] : [],
      attachments: input.attachments?.length ? input.attachments : undefined,
      threadId: input.threadId,
      scheduledFor: input.scheduledFor,
    }
    messages = [message, ...messages]
    save(messages)
    return message
  },
  /** Save a draft (composer "Save draft", CSV import, send-undo restore). */
  async saveDraft(input: SendInput): Promise<EmailMessage> {
    await delay()
    const message: EmailMessage = {
      id: `e-${Date.now()}`,
      folder: 'drafts',
      from: 'You',
      to: input.to,
      cc: input.cc || undefined,
      bcc: input.bcc || undefined,
      subject: input.subject || '(No subject)',
      body: input.body,
      at: new Date().toISOString(),
      read: true,
      starred: false,
      category: 'primary',
      labels: [],
      attachments: input.attachments?.length ? input.attachments : undefined,
      threadId: input.threadId,
      scheduledFor: input.scheduledFor,
    }
    messages = [message, ...messages]
    save(messages)
    return message
  },
  async patch(id: string, patch: Partial<EmailMessage>): Promise<EmailMessage> {
    await delay(120)
    const found = messages.find((m) => m.id === id)
    if (!found) throw new Error('Message not found.')
    const updated = { ...found, ...patch }
    messages = messages.map((m) => (m.id === id ? updated : m))
    save(messages)
    return updated
  },
  /** Permanently delete a message (Trash → delete forever, send-undo). */
  async remove(id: string): Promise<void> {
    await delay(120)
    messages = messages.filter((m) => m.id !== id)
    save(messages)
  },
  unreadCount(): number {
    return messages.filter((m) => m.folder === 'inbox' && !m.read).length
  },
  /** Label catalogue (create / rename / delete also fix up messages). */
  getLabels(): EmailLabel[] {
    return [...labels]
  },
  nextLabelColor(): string {
    return LABEL_PALETTE[labels.length % LABEL_PALETTE.length]!
  },
  createLabel(name: string, color: string): EmailLabel {
    const trimmed = name.trim()
    const existing = labels.find((l) => l.name.toLowerCase() === trimmed.toLowerCase())
    if (existing) return existing
    const label: EmailLabel = { name: trimmed, color }
    labels = [...labels, label]
    saveLabels(labels)
    return label
  },
  renameLabel(oldName: string, newName: string): void {
    const trimmed = newName.trim()
    if (!trimmed || trimmed === oldName) return
    labels = labels.map((l) => (l.name === oldName ? { ...l, name: trimmed } : l))
    saveLabels(labels)
    messages = messages.map((m) => ({
      ...m,
      labels: m.labels.map((l) => (l === oldName ? trimmed : l)),
    }))
    save(messages)
  },
  deleteLabel(name: string): void {
    labels = labels.filter((l) => l.name !== name)
    saveLabels(labels)
    messages = messages.map((m) => ({
      ...m,
      labels: m.labels.filter((l) => l !== name),
    }))
    save(messages)
  },
  /** Email signature, stored per browser. */
  getSignature(fallbackName: string, fallbackEmail: string): EmailSignature {
    try {
      const raw = localStorage.getItem(SIGNATURE_KEY)
      if (raw) return JSON.parse(raw) as EmailSignature
    } catch {
      // fall through to default
    }
    return defaultEmailSignature(fallbackName, fallbackEmail)
  },
  saveSignature(signature: EmailSignature): void {
    try {
      localStorage.setItem(SIGNATURE_KEY, JSON.stringify(signature))
    } catch {
      // ignore
    }
  },
}
