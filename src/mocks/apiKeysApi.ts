import { logAudit } from '@/lib/audit'

export const API_KEY_SCOPES = ['users.read', 'users.write', 'products.read', 'products.write', 'broadcasts.send', 'exports.read'] as const
export type ApiKeyScope = (typeof API_KEY_SCOPES)[number]

export interface ApiKey {
  id: string
  name: string
  prefix: string
  scopes: ApiKeyScope[]
  createdAt: string
  lastUsedAt: string | null
  status: 'active' | 'revoked'
}

const STORAGE_KEY = 'asb_api_keys_v1'

const seed: ApiKey[] = [
  { id: 'k-1', name: 'Production sync', prefix: 'ask_live_9f2c', scopes: ['users.read', 'products.read', 'exports.read'], createdAt: '2026-05-12T09:00:00.000Z', lastUsedAt: '2026-06-09T18:20:00.000Z', status: 'active' },
  { id: 'k-2', name: 'Mobile app', prefix: 'ask_live_71ad', scopes: ['users.read', 'broadcasts.send'], createdAt: '2026-04-28T11:30:00.000Z', lastUsedAt: '2026-06-08T08:02:00.000Z', status: 'active' },
  { id: 'k-3', name: 'Old reporting job', prefix: 'ask_live_3b90', scopes: ['exports.read'], createdAt: '2026-03-02T14:00:00.000Z', lastUsedAt: null, status: 'revoked' },
]

function load(): ApiKey[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as ApiKey[]
  } catch {
    // fall through
  }
  return seed
}

function save(rows: ApiKey[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rows))
  } catch {
    // ignore
  }
}

function delay(ms = 200): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function randomSecret(): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let out = ''
  for (let i = 0; i < 24; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)]
  return `ask_live_${out}`
}

export const apiKeysMock = {
  async list(): Promise<ApiKey[]> {
    await delay()
    return [...load()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
  async create(name: string, scopes: ApiKeyScope[]): Promise<{ key: ApiKey; secret: string }> {
    await delay(200)
    const secret = randomSecret()
    const key: ApiKey = { id: `k-${Date.now()}`, name, prefix: secret.slice(0, 13), scopes, createdAt: new Date().toISOString(), lastUsedAt: null, status: 'active' }
    save([key, ...load()])
    logAudit('Create', `API key — ${name}`)
    return { key, secret }
  },
  async revoke(id: string): Promise<void> {
    await delay(120)
    const found = load().find((k) => k.id === id)
    save(load().map((k) => (k.id === id ? { ...k, status: 'revoked' as const } : k)))
    if (found) logAudit('Update', `API key revoked — ${found.name}`)
  },
  async remove(id: string): Promise<void> {
    await delay(120)
    const found = load().find((k) => k.id === id)
    save(load().filter((k) => k.id !== id))
    if (found) logAudit('Delete', `API key — ${found.name}`)
  },
}
