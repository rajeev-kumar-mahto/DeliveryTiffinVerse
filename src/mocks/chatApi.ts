import type { ReactionCounts } from '@/components/ui/ReactionBar'
import type { FileKind } from '@/mocks/filesApi'

export type MessageStatus = 'sent' | 'delivered' | 'read'
export type ConversationStatus = 'active' | 'requested' | 'rejected'

export interface ChatAttachment {
  id: string
  name: string
  kind: FileKind
  sizeKb: number
  url: string
  isImage: boolean
}

export interface ChatMessageItem {
  id: string
  conversationId: string
  author: string
  text: string
  at: string
  mine: boolean
  read: boolean
  /** Delivery state shown as ticks on your own messages. */
  status?: MessageStatus
  replyToId?: string
  reactions: ReactionCounts
  /** First attachment (kept for compatibility). */
  attachment?: ChatAttachment
  /** All attachments on the message. */
  attachments?: ChatAttachment[]
  voice?: { url: string; durationSec: number }
}

export interface Conversation {
  id: string
  name: string
  role?: string
  /** What the conversation is about (order / listing / topic) — shown in
    the list row and quoted in the thread's context header. */
  topic?: string
  online: boolean
  unread: number
  lastMessage: string
  lastAt: string
  color: string
  pinned?: boolean
  muted?: boolean
  archived?: boolean
  /** 'requested' = an introduction awaiting your answer; 'rejected' = declined. */
  status?: ConversationStatus
  email?: string
  phone?: string
}

const MIN = 60_000
const DAY = 24 * 60 * MIN
/** ISO timestamp `minutes` minutes ago, optionally `days` days further back. */
const ago = (minutes: number, days = 0): string =>
  new Date(Date.now() - days * DAY - minutes * MIN).toISOString()

const conversations: Conversation[] = [
  { id: 'c-1', name: 'Nora Patel', role: 'Operations Lead', topic: 'Release v1.1 notes', online: true, unread: 2, lastMessage: 'Also — can you confirm the release notes for v1.1 before noon?', lastAt: ago(24), color: '#2563EB', pinned: true, email: 'nora.patel@example.com', phone: '+91 98200 12345' },
  { id: 'c-2', name: 'Team — Product', role: 'Product team', topic: 'Release v1.1 launch', online: true, unread: 0, lastMessage: 'Good call — I will add the limits to the release notes too.', lastAt: ago(63), color: '#16A34A', email: 'product@example.com' },
  { id: 'c-3', name: 'Cara Manager', role: 'Support Lead', topic: 'Pricing page review', online: false, unread: 1, lastMessage: 'Pricing notes came through — thank you, the table on page 2 is exactly what we needed.', lastAt: ago(95), color: '#7C3AED', email: 'cara.manager@example.com', phone: '+91 98110 98765' },
  { id: 'c-4', name: 'Dev Editor', role: 'Content Editor', topic: 'Q2 report', online: true, unread: 0, lastMessage: 'Ha — that clock has seen more releases than all of us.', lastAt: ago(60, 1), color: '#EA580C', email: 'dev.editor@example.com' },
  { id: 'c-5', name: 'Priya Sharma', role: 'Customer · Order #4821', topic: 'Order #4821 — delivery & invoice', online: true, unread: 3, lastMessage: 'Never mind — it opened after a refresh. Thanks!', lastAt: ago(2), color: '#DB2777', email: 'priya.sharma@example.com', phone: '+91 99300 45678' },
  { id: 'c-6', name: 'Rohan Mehta', role: 'Buyer · Pricing enquiry', topic: 'Bulk pricing — 500 units', online: false, unread: 0, lastMessage: 'Done — the rate is held till Friday evening. I will send the quote sheet.', lastAt: ago(120, 1), color: '#0891B2', email: 'rohan.mehta@example.com', phone: '+91 98765 43210' },
  { id: 'c-7', name: 'Sana Khan', role: 'Seller · Onboarding', topic: 'Store logo upload', online: true, unread: 2, lastMessage: 'Got it — that error means the file is over the limit. Try exporting the logo at 1024px wide.', lastAt: ago(33), color: '#65A30D', email: 'sana.khan@example.com' },
  { id: 'c-8', name: 'Vikram Patel', role: 'Vendor · Stock updates', topic: 'Sugar stock sheets — June / July', online: false, unread: 0, lastMessage: 'July sheet is ready too — same layout as June.', lastAt: ago(180, 1), color: '#B45309', email: 'vikram.patel@example.com', phone: '+91 98450 11223' },
  { id: 'c-9', name: 'Arjun Desai', role: 'Buyer · Introduction requested', topic: 'Introduction — farm equipment marketplace', online: true, unread: 1, lastMessage: 'Our catalogue is attached.', lastAt: ago(105), color: '#1F2937', status: 'requested', email: 'arjun.desai@example.com', phone: '+91 98900 33445' },
  { id: 'c-10', name: 'Meera Iyer', role: 'Broker · Partnerships', topic: 'Broker partnerships — Pune & Nashik', online: true, unread: 0, lastMessage: 'Same here. Let us set up a call next week to talk partnerships.', lastAt: ago(90, 1), color: '#9333EA', muted: true, email: 'meera.iyer@example.com' },
]

let messages: ChatMessageItem[] = [
  // c-1 — Nora Patel, Operations Lead (pinned)
  { id: 'm-1', conversationId: 'c-1', author: 'Nora Patel', text: 'Hi! The users export is ready — CSV, XLSX and PDF all work.', at: ago(58, 2), mine: false, read: true, reactions: { '👍': ['you'] } },
  { id: 'm-2', conversationId: 'c-1', author: 'You', text: 'Great — I will check the filters too.', at: ago(56, 2), mine: true, read: true, status: 'read', reactions: {} },
  { id: 'm-3', conversationId: 'c-1', author: 'Nora Patel', text: 'Filters are in the URL now, so you can share the link.', at: ago(55, 2), mine: false, read: true, reactions: {} },
  { id: 'm-4', conversationId: 'c-1', author: 'You', text: 'Shared it with Cara. She asked about the pricing page review.', at: ago(40, 2), mine: true, read: true, status: 'read', replyToId: 'm-3', reactions: {} },
  { id: 'm-5', conversationId: 'c-1', author: 'Nora Patel', text: 'Pricing page is on my list for tomorrow morning.', at: ago(20, 2), mine: false, read: true, reactions: {} },
  { id: 'm-6', conversationId: 'c-1', author: 'Nora Patel', text: 'Morning — the Q2 report PDF is in the shared folder.', at: ago(48, 1), mine: false, read: true, reactions: {}, attachment: { id: 'a-1', name: 'Q2 Report.pdf', kind: 'pdf', sizeKb: 1840, url: '#', isImage: false } },
  { id: 'm-7', conversationId: 'c-1', author: 'You', text: 'Got it, thanks. I will add the June dispatch numbers.', at: ago(45, 1), mine: true, read: true, status: 'read', reactions: {} },
  { id: 'm-8', conversationId: 'c-1', author: 'Nora Patel', text: 'Voice note — the export timing details are in here.', at: ago(41), mine: false, read: true, reactions: {}, voice: { url: '#', durationSec: 42 } },
  { id: 'm-9', conversationId: 'c-1', author: 'Nora Patel', text: 'The export job finished in under a minute this time.', at: ago(40), mine: false, read: true, reactions: { '🎉': ['you'] } },
  { id: 'm-10', conversationId: 'c-1', author: 'You', text: 'Nice. The XLSX formatting looks clean too.', at: ago(39), mine: true, read: true, status: 'read', reactions: {} },
  { id: 'm-11', conversationId: 'c-1', author: 'You', text: 'I will pull the June dispatch numbers into it today.', at: ago(38), mine: true, read: true, status: 'read', reactions: {} },
  { id: 'm-12', conversationId: 'c-1', author: 'Nora Patel', text: 'Perfect — send it over once the dispatch numbers are in.', at: ago(25), mine: false, read: false, reactions: {} },
  { id: 'm-13', conversationId: 'c-1', author: 'Nora Patel', text: 'Also — can you confirm the release notes for v1.1 before noon?', at: ago(24), mine: false, read: false, reactions: {} },
  // c-2 — Team — Product
  { id: 'm-14', conversationId: 'c-2', author: 'Cara Manager', text: 'Release notes are drafted — v1.1 ships the new filters and bulk actions.', at: ago(82, 1), mine: false, read: true, reactions: {} },
  { id: 'm-15', conversationId: 'c-2', author: 'Cara Manager', text: 'Release v1.1 is out 🎉', at: ago(80, 1), mine: false, read: true, reactions: { '🎉': ['you', 'ava'] } },
  { id: 'm-16', conversationId: 'c-2', author: 'You', text: 'Changelog posted. Watching for feedback today.', at: ago(75, 1), mine: true, read: true, status: 'read', reactions: {} },
  { id: 'm-17', conversationId: 'c-2', author: 'Dev Editor', text: 'Docs updated to match — the filters page has the new screenshots.', at: ago(58, 1), mine: false, read: true, reactions: {} },
  { id: 'm-18', conversationId: 'c-2', author: 'Cara Manager', text: 'Two users asked about bulk export limits. I pointed them to the help page.', at: ago(90), mine: false, read: true, reactions: {} },
  { id: 'm-19', conversationId: 'c-2', author: 'You', text: 'Good call — I will add the limits to the release notes too.', at: ago(63), mine: true, read: true, status: 'delivered', replyToId: 'm-18', reactions: {} },
  // c-3 — Cara Manager
  { id: 'm-20', conversationId: 'c-3', author: 'Cara Manager', text: 'Can you review the pricing page?', at: ago(48, 2), mine: false, read: true, reactions: {} },
  { id: 'm-21', conversationId: 'c-3', author: 'You', text: 'On it — I will send notes by 5.', at: ago(40, 2), mine: true, read: true, status: 'read', reactions: {} },
  { id: 'm-22', conversationId: 'c-3', author: 'Cara Manager', text: 'No rush, tomorrow works too.', at: ago(15, 2), mine: false, read: true, reactions: {} },
  { id: 'm-23', conversationId: 'c-3', author: 'Cara Manager', text: 'Pricing notes came through — thank you, the table on page 2 is exactly what we needed.', at: ago(95), mine: false, read: false, reactions: { '❤️': ['you'] } },
  // c-4 — Dev Editor
  { id: 'm-24', conversationId: 'c-4', author: 'Dev Editor', text: 'Sent the Q2 report PDF.', at: ago(55, 2), mine: false, read: true, reactions: {}, attachment: { id: 'a-2', name: 'Q2 Report.pdf', kind: 'pdf', sizeKb: 1840, url: '#', isImage: false } },
  { id: 'm-25', conversationId: 'c-4', author: 'You', text: 'Thanks — the charts look good.', at: ago(40, 2), mine: true, read: true, status: 'read', reactions: {} },
  { id: 'm-26', conversationId: 'c-4', author: 'Dev Editor', text: 'I fixed the June totals on page 3.', at: ago(38, 2), mine: false, read: true, reactions: { '👍': ['you'] } },
  { id: 'm-27', conversationId: 'c-4', author: 'Dev Editor', text: 'Found this on the old office desk — keeping it for the retro corner.', at: ago(80, 1), mine: false, read: true, reactions: {}, attachment: { id: 'a-3', name: 'Desk clock.jpg', kind: 'image', sizeKb: 34, url: '/seed/desk-clock.svg', isImage: true } },
  { id: 'm-28', conversationId: 'c-4', author: 'You', text: 'Ha — that clock has seen more releases than all of us.', at: ago(60, 1), mine: true, read: true, status: 'read', replyToId: 'm-27', reactions: { '😂': ['dev'] } },
  // c-5 — Priya Sharma, Order #4821
  { id: 'm-29', conversationId: 'c-5', author: 'Priya Sharma', text: 'Hi, I placed order #4821 yesterday and it still shows processing.', at: ago(55, 2), mine: false, read: true, reactions: {} },
  { id: 'm-30', conversationId: 'c-5', author: 'You', text: 'Hi Priya, let me check that for you.', at: ago(53, 2), mine: true, read: true, status: 'read', reactions: {} },
  { id: 'm-31', conversationId: 'c-5', author: 'Priya Sharma', text: 'Thanks — it is a gift, so I need it by Friday.', at: ago(50, 2), mine: false, read: true, reactions: {} },
  { id: 'm-32', conversationId: 'c-5', author: 'You', text: 'It is packed and leaves the warehouse today. Tracking will update by evening.', at: ago(48, 2), mine: true, read: true, status: 'read', reactions: {} },
  { id: 'm-33', conversationId: 'c-5', author: 'Priya Sharma', text: 'Perfect, thank you!', at: ago(47, 2), mine: false, read: true, reactions: { '❤️': ['you'] } },
  { id: 'm-34', conversationId: 'c-5', author: 'Priya Sharma', text: 'One more thing — the invoice shows the old address. Can you update it?', at: ago(40, 1), mine: false, read: true, reactions: {} },
  { id: 'm-35', conversationId: 'c-5', author: 'You', text: 'Done — the corrected invoice is attached.', at: ago(35, 1), mine: true, read: true, status: 'read', reactions: {}, attachment: { id: 'a-4', name: 'Invoice-4821.pdf', kind: 'pdf', sizeKb: 96, url: '#', isImage: false } },
  { id: 'm-36', conversationId: 'c-5', author: 'Priya Sharma', text: 'Got the invoice, thanks.', at: ago(32), mine: false, read: false, reactions: {} },
  { id: 'm-37', conversationId: 'c-5', author: 'You', text: 'You are welcome. The courier should deliver by Thursday.', at: ago(25), mine: true, read: true, status: 'read', reactions: {} },
  { id: 'm-38', conversationId: 'c-5', author: 'Priya Sharma', text: 'The tracking link is not opening for me.', at: ago(20), mine: false, read: false, reactions: {} },
  { id: 'm-39', conversationId: 'c-5', author: 'Priya Sharma', text: 'Never mind — it opened after a refresh. Thanks!', at: ago(2), mine: false, read: false, reactions: {} },
  // c-6 — Rohan Mehta
  { id: 'm-40', conversationId: 'c-6', author: 'Rohan Mehta', text: 'Hi, what is the bulk pricing for 500 units?', at: ago(70, 2), mine: false, read: true, reactions: {} },
  { id: 'm-41', conversationId: 'c-6', author: 'You', text: 'For 500 units it is ₹42 per unit, including GST.', at: ago(50, 2), mine: true, read: true, status: 'read', reactions: {} },
  { id: 'm-42', conversationId: 'c-6', author: 'Rohan Mehta', text: 'That works. Can you hold the rate till Friday?', at: ago(30, 2), mine: false, read: true, reactions: {} },
  { id: 'm-43', conversationId: 'c-6', author: 'You', text: 'Done — the rate is held till Friday evening. I will send the quote sheet.', at: ago(120, 1), mine: true, read: true, status: 'read', reactions: {}, attachment: { id: 'a-5', name: 'Quote-500-units.xlsx', kind: 'excel', sizeKb: 48, url: '#', isImage: false } },
  // c-7 — Sana Khan
  { id: 'm-44', conversationId: 'c-7', author: 'Sana Khan', text: 'My store logo will not upload.', at: ago(65), mine: false, read: false, reactions: {} },
  { id: 'm-45', conversationId: 'c-7', author: 'Sana Khan', text: 'It says “file too large” every time.', at: ago(64), mine: false, read: false, reactions: {} },
  { id: 'm-46', conversationId: 'c-7', author: 'You', text: 'The limit is 5 MB — could you check the file size? A smaller PNG usually does it.', at: ago(60), mine: true, read: true, status: 'read', reactions: {} },
  { id: 'm-47', conversationId: 'c-7', author: 'Sana Khan', text: 'Voice note — I recorded the exact error message.', at: ago(56), mine: false, read: true, reactions: {}, voice: { url: '#', durationSec: 18 } },
  { id: 'm-48', conversationId: 'c-7', author: 'You', text: 'Got it — that error means the file is over the limit. Try exporting the logo at 1024px wide.', at: ago(33), mine: true, read: true, status: 'read', replyToId: 'm-47', reactions: {} },
  // c-8 — Vikram Patel
  { id: 'm-49', conversationId: 'c-8', author: 'Vikram Patel', text: 'Sugar stock sheet updated for June.', at: ago(90, 3), mine: false, read: true, reactions: {} },
  { id: 'm-50', conversationId: 'c-8', author: 'Vikram Patel', text: 'Dispatch numbers are in column D this time.', at: ago(75, 3), mine: false, read: true, reactions: {} },
  { id: 'm-51', conversationId: 'c-8', author: 'You', text: 'Thanks Vikram, picked it up for the closing stock report.', at: ago(60, 3), mine: true, read: true, status: 'read', reactions: { '👍': ['vikram'] } },
  { id: 'm-52', conversationId: 'c-8', author: 'Vikram Patel', text: 'July sheet is ready too — same layout as June.', at: ago(180, 1), mine: false, read: true, reactions: {} },
  // c-9 — Arjun Desai, introduction requested
  { id: 'm-53', conversationId: 'c-9', author: 'Arjun Desai', text: 'Hi — I run a small marketplace for farm equipment and I would like an introduction to your team. We are looking for a bulk buyer for 200 units.', at: ago(107), mine: false, read: false, reactions: {} },
  { id: 'm-54', conversationId: 'c-9', author: 'Arjun Desai', text: 'Happy to share our catalogue and pricing first, if that helps.', at: ago(106), mine: false, read: true, reactions: {} },
  { id: 'm-55', conversationId: 'c-9', author: 'Arjun Desai', text: 'Our catalogue is attached.', at: ago(105), mine: false, read: true, reactions: {}, attachment: { id: 'a-6', name: 'Catalogue-Arjun.pdf', kind: 'pdf', sizeKb: 512, url: '#', isImage: false } },
  // c-10 — Meera Iyer (muted)
  { id: 'm-56', conversationId: 'c-10', author: 'Meera Iyer', text: 'Hi! We work with brokers in Pune and Nashik — would love to compare notes on buyer demand.', at: ago(55, 2), mine: false, read: true, reactions: {} },
  { id: 'm-57', conversationId: 'c-10', author: 'You', text: 'Hi Meera — happy to chat. What segments are moving fastest for you right now?', at: ago(20, 2), mine: true, read: true, status: 'read', reactions: {} },
  { id: 'm-58', conversationId: 'c-10', author: 'Meera Iyer', text: 'Agri equipment and small warehouses. Buyer enquiries doubled since May.', at: ago(10, 2), mine: false, read: true, reactions: {} },
  { id: 'm-59', conversationId: 'c-10', author: 'You', text: 'Same here. Let us set up a call next week to talk partnerships.', at: ago(90, 1), mine: true, read: true, status: 'sent', reactions: {} },
]

const REPLIES: Record<string, { author: string; text: string }> = {
  'c-1': { author: 'Nora Patel', text: 'Got it — thanks!' },
  'c-2': { author: 'Cara Manager', text: 'Noted, thanks!' },
  'c-3': { author: 'Cara Manager', text: 'Thanks for the update.' },
  'c-4': { author: 'Dev Editor', text: 'Sounds good.' },
  'c-5': { author: 'Priya Sharma', text: 'Thanks, that helps!' },
  'c-6': { author: 'Rohan Mehta', text: 'Great, I will confirm by Friday.' },
  'c-7': { author: 'Sana Khan', text: 'Thanks — that worked!' },
  'c-8': { author: 'Vikram Patel', text: 'You are welcome.' },
  'c-9': { author: 'Arjun Desai', text: 'Thank you — I will send the details over.' },
  'c-10': { author: 'Meera Iyer', text: 'Next Tuesday works for me.' },
}

const KEY = 'asb_mock_chat_v3'

function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ messages, conversations }))
  } catch {
    // storage unavailable; changes still apply in memory
  }
}

function load(): void {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as
      | { messages: ChatMessageItem[]; conversations: Conversation[] }
      | ChatMessageItem[]
    if (Array.isArray(parsed)) {
      messages = parsed
      return
    }
    if (parsed.messages) messages = parsed.messages
    if (parsed.conversations) {
      for (const saved of parsed.conversations) {
        const index = conversations.findIndex((c) => c.id === saved.id)
        if (index >= 0) conversations[index] = { ...conversations[index], ...saved }
      }
    }
  } catch {
    // keep seed
  }
}

load()

function delay(ms = 200): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function touchConversation(conversationId: string, lastMessage: string, at: string): void {
  const index = conversations.findIndex((c) => c.id === conversationId)
  if (index >= 0) {
    // Replace the object, never mutate it: the cached query data holds the
    // same object reference, so an in-place edit makes TanStack Query's
    // structural sharing treat the patched/refetched data as unchanged and
    // the list totals never recompute.
    conversations[index] = {
      ...conversations[index],
      lastMessage,
      lastAt: at,
    }
  }
}

function sortedConversations(list: Conversation[]): Conversation[] {
  return [...list].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1
    return b.lastAt.localeCompare(a.lastAt)
  })
}

export const chatMock = {
  async conversations(search: string): Promise<Conversation[]> {
    await delay(120)
    const q = search.trim().toLowerCase()
    const list = conversations.filter((c) => !q || c.name.toLowerCase().includes(q) || c.lastMessage.toLowerCase().includes(q) || (c.topic ?? '').toLowerCase().includes(q))
    return sortedConversations(list)
  },
  async messages(conversationId: string): Promise<ChatMessageItem[]> {
    await delay()
    return messages.filter((m) => m.conversationId === conversationId).sort((a, b) => a.at.localeCompare(b.at))
  },
  async send(input: { conversationId: string; text: string; replyToId?: string; attachment?: ChatAttachment; attachments?: ChatAttachment[]; voice?: { url: string; durationSec: number } }): Promise<ChatMessageItem> {
    await delay(150)
    const attachments = input.attachments ?? (input.attachment ? [input.attachment] : undefined)
    const summary = input.text || (attachments?.length ? (attachments.length > 1 ? `Sent ${attachments.length} files` : `Sent ${attachments[0].name}`) : 'Voice note')
    const message: ChatMessageItem = { id: `m-${Date.now()}`, conversationId: input.conversationId, author: 'You', text: input.text, at: new Date().toISOString(), mine: true, read: false, status: 'sent', replyToId: input.replyToId, reactions: {}, attachment: attachments?.[0], attachments, voice: input.voice }
    messages = [...messages, message]
    touchConversation(input.conversationId, summary, message.at)
    save()
    return message
  },
  async reply(conversationId: string): Promise<ChatMessageItem> {
    await delay(150)
    const canned = REPLIES[conversationId] ?? { author: 'Nora Patel', text: 'Got it — thanks!' }
    const message: ChatMessageItem = { id: `m-${Date.now()}-r`, conversationId, author: canned.author, text: canned.text, at: new Date().toISOString(), mine: false, read: true, reactions: {} }
    // Your earlier messages have now been seen.
    messages = messages.map((m) => (m.conversationId === conversationId && m.mine ? { ...m, read: true, status: 'read' as MessageStatus } : m))
    messages = [...messages, message]
    touchConversation(conversationId, canned.text, message.at)
    save()
    return message
  },
  async toggleReaction(messageId: string, emoji: string, myId = 'you'): Promise<ReactionCounts> {
    await delay(80)
    const message = messages.find((m) => m.id === messageId)
    if (!message) throw new Error('Message not found.')
    const users = [...(message.reactions[emoji] ?? [])]
    const index = users.indexOf(myId)
    if (index >= 0) users.splice(index, 1)
    else users.push(myId)
    const reactions: ReactionCounts = { ...message.reactions, [emoji]: users }
    if (users.length === 0) delete reactions[emoji]
    messages = messages.map((m) => (m.id === messageId ? { ...m, reactions } : m))
    save()
    return reactions
  },
  async deleteMessage(messageId: string): Promise<void> {
    await delay(80)
    messages = messages.filter((m) => m.id !== messageId)
    save()
  },
  async forward(messageId: string, toConversationId: string): Promise<void> {
    await delay(120)
    const source = messages.find((m) => m.id === messageId)
    if (!source) return
    messages = [...messages, { ...source, id: `m-${Date.now()}`, conversationId: toConversationId, mine: true, at: new Date().toISOString(), status: 'sent', reactions: {} }]
    touchConversation(toConversationId, source.text || `Sent ${source.attachments?.[0]?.name ?? 'a file'}`, new Date().toISOString())
    save()
  },
  async markRead(conversationId: string): Promise<void> {
    await delay(60)
    messages = messages.map((m) => (m.conversationId === conversationId ? { ...m, read: true, status: m.mine ? 'read' as MessageStatus : m.status } : m))
    const index = conversations.findIndex((c) => c.id === conversationId)
    if (index >= 0) conversations[index] = { ...conversations[index], unread: 0 }
    save()
  },
  async togglePin(conversationId: string): Promise<Conversation> {
    await delay(60)
    const index = conversations.findIndex((c) => c.id === conversationId)
    if (index < 0) throw new Error('Conversation not found.')
    const updated = { ...conversations[index], pinned: !conversations[index].pinned }
    conversations[index] = updated
    save()
    return updated
  },
  async toggleMute(conversationId: string): Promise<Conversation> {
    await delay(60)
    const index = conversations.findIndex((c) => c.id === conversationId)
    if (index < 0) throw new Error('Conversation not found.')
    const updated = { ...conversations[index], muted: !conversations[index].muted }
    conversations[index] = updated
    save()
    return updated
  },
  async toggleArchive(conversationId: string): Promise<Conversation> {
    await delay(60)
    const index = conversations.findIndex((c) => c.id === conversationId)
    if (index < 0) throw new Error('Conversation not found.')
    const updated = { ...conversations[index], archived: !conversations[index].archived }
    conversations[index] = updated
    save()
    return updated
  },
  async respondIntroduction(conversationId: string, accept: boolean): Promise<Conversation> {
    await delay(120)
    const index = conversations.findIndex((c) => c.id === conversationId)
    if (index < 0) throw new Error('Conversation not found.')
    const updated = { ...conversations[index], status: accept ? 'active' as const : 'rejected' as const }
    conversations[index] = updated
    save()
    return updated
  },
}
