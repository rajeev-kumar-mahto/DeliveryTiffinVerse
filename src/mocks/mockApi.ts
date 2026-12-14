import type { ListParams, ListResult } from '@/lib/api/types'
import type { AuthUser } from '@/lib/store/auth'
import type { Product, ProductInput } from '@/features/products/types'
import type { User, UserInput } from '@/features/users/types'
import { logAudit } from '@/lib/audit'
import { permissionsForRoles } from '@/mocks/rolesApi'

export interface DashboardStats {
  users: number
  products: number
  revenue: number
  orders: number
  revenueSeries: { month: string; value: number }[]
  salesByCategory: { label: string; value: number }[]
  activity: { id: string; actor: string; action: string; at: string }[]
}

interface MockDb {
  users: User[]
  products: Product[]
}

const DB_KEY = 'asb_mock_db_v1'

const seedUsers: User[] = [
  { id: 'u-1', name: 'Ava Admin', email: 'admin@example.com', roles: ['admin'], status: 'active', createdAt: '2026-01-05T09:00:00.000Z' },
  { id: 'u-2', name: 'Ben Viewer', email: 'viewer@example.com', roles: ['viewer'], status: 'active', createdAt: '2026-01-12T09:00:00.000Z' },
  { id: 'u-3', name: 'Cara Manager', email: 'cara@example.com', roles: ['manager'], status: 'active', createdAt: '2026-02-02T09:00:00.000Z' },
  { id: 'u-4', name: 'Dev Editor', email: 'dev@example.com', roles: ['editor'], status: 'invited', createdAt: '2026-02-18T09:00:00.000Z' },
  { id: 'u-5', name: 'Eli Support', email: 'eli@example.com', roles: ['editor'], status: 'suspended', createdAt: '2026-03-01T09:00:00.000Z' },
  { id: 'u-6', name: 'Fay Analyst', email: 'fay@example.com', roles: ['viewer'], status: 'active', createdAt: '2026-03-14T09:00:00.000Z' },
  { id: 'u-31', name: 'Mia Multi', email: 'multi@example.com', roles: ['manager', 'editor'], status: 'active', createdAt: '2026-03-16T09:00:00.000Z' },
  ...[
    ['Gina Rao', 'gina@example.com', 'editor', 'active', '2026-03-18'],
    ['Hugo Patel', 'hugo@example.com', 'viewer', 'active', '2026-03-22'],
    ['Ivy Chen', 'ivy@example.com', 'manager', 'active', '2026-03-25'],
    ['Jack Nolan', 'jack@example.com', 'editor', 'invited', '2026-03-28'],
    ['Kara Singh', 'kara@example.com', 'viewer', 'active', '2026-04-02'],
    ['Leo Martins', 'leo@example.com', 'editor', 'active', '2026-04-05'],
    ['Mia Kapoor', 'mia@example.com', 'viewer', 'suspended', '2026-04-08'],
    ['Nina Roy', 'nina@example.com', 'manager', 'active', '2026-04-11'],
    ['Omar Farouk', 'omar@example.com', 'editor', 'active', '2026-04-14'],
    ['Priya Nair', 'priya@example.com', 'viewer', 'active', '2026-04-17'],
    ['Quinn Adams', 'quinn@example.com', 'editor', 'invited', '2026-04-20'],
    ['Rita Das', 'rita@example.com', 'viewer', 'active', '2026-04-23'],
    ['Sam Ortiz', 'sam@example.com', 'manager', 'active', '2026-04-26'],
    ['Tara Iqbal', 'tara@example.com', 'editor', 'active', '2026-04-29'],
    ['Umar Khan', 'umar@example.com', 'viewer', 'active', '2026-05-02'],
    ['Vera Lopez', 'vera@example.com', 'editor', 'active', '2026-05-05'],
    ['Will Chen', 'will@example.com', 'viewer', 'invited', '2026-05-08'],
    ['Xena Park', 'xena@example.com', 'manager', 'active', '2026-05-11'],
    ['Yusuf Ali', 'yusuf@example.com', 'editor', 'active', '2026-05-14'],
    ['Zoe Baker', 'zoe@example.com', 'viewer', 'active', '2026-05-17'],
    ['Arun Mehta', 'arun@example.com', 'editor', 'active', '2026-05-20'],
    ['Bella Fox', 'bella@example.com', 'viewer', 'active', '2026-05-23'],
    ['Chris Day', 'chris@example.com', 'manager', 'active', '2026-05-26'],
    ['Dana Cole', 'dana@example.com', 'editor', 'suspended', '2026-05-29'],
  ].map(([name, email, role, status, date], index) => ({
    id: `u-${index + 7}`,
    name: name as string,
    email: email as string,
    roles: [role as string],
    status: status as User['status'],
    createdAt: `${date}T09:00:00.000Z`,
  })),
]

const seedProducts: Product[] = [
  { id: 'p-1', name: 'Starter Laptop', sku: 'LAP-001', price: 899, stock: 24, category: 'Hardware', status: 'active', tags: ['bestseller', 'featured'], createdAt: '2026-01-10T09:00:00.000Z' },
  { id: 'p-2', name: 'Wireless Mouse', sku: 'MOU-014', price: 29, stock: 180, category: 'Accessories', status: 'active', tags: ['bestseller'], createdAt: '2026-01-22T09:00:00.000Z' },
  { id: 'p-3', name: 'USB-C Hub', sku: 'HUB-007', price: 49, stock: 64, category: 'Accessories', status: 'active', tags: ['new'], createdAt: '2026-02-05T09:00:00.000Z' },
  { id: 'p-4', name: 'Monitor 27"', sku: 'MON-027', price: 249, stock: 0, category: 'Hardware', status: 'draft', tags: ['featured'], createdAt: '2026-02-20T09:00:00.000Z' },
  { id: 'p-5', name: 'Keyboard', sku: 'KEY-003', price: 79, stock: 92, category: 'Accessories', status: 'active', createdAt: '2026-03-03T09:00:00.000Z' },
  ...[
    ['Webcam HD', 'CAM-011', 59, 40, 'Accessories', 'active', '2026-03-06'],
    ['Mechanical Keyboard', 'KEY-009', 129, 18, 'Accessories', 'active', '2026-03-09'],
    ['Laptop Stand', 'STD-002', 39, 120, 'Accessories', 'active', '2026-03-12'],
    ['Docking Station', 'DOC-005', 199, 12, 'Hardware', 'active', '2026-03-15'],
    ['Noise-Cancelling Headset', 'HST-021', 149, 33, 'Accessories', 'active', '2026-03-18'],
    ['External SSD 1TB', 'SSD-100', 119, 56, 'Hardware', 'active', '2026-03-21'],
    ['Office Suite Licence', 'SW-001', 99, 500, 'Software', 'active', '2026-03-24'],
    ['Antivirus Licence', 'SW-002', 49, 500, 'Software', 'active', '2026-03-27'],
    ['Projector Mini', 'PRJ-004', 299, 7, 'Hardware', 'active', '2026-03-30'],
    ['Cable Kit USB-C', 'CAB-008', 19, 240, 'Accessories', 'active', '2026-04-02'],
    ['Ergonomic Chair', 'CHR-001', 349, 9, 'Hardware', 'active', '2026-04-05'],
    ['Standing Desk', 'DSK-003', 499, 4, 'Hardware', 'draft', '2026-04-08'],
    ['Mouse Pad XL', 'PAD-006', 15, 300, 'Accessories', 'active', '2026-04-11'],
    ['Wi-Fi Router', 'NET-012', 89, 22, 'Hardware', 'active', '2026-04-14'],
    ['Smart Speaker', 'SPK-007', 79, 0, 'Hardware', 'draft', '2026-04-17'],
    ['Drawing Tablet', 'TAB-002', 179, 14, 'Hardware', 'active', '2026-04-20'],
    ['Backup Drive 2TB', 'HDD-020', 89, 48, 'Hardware', 'active', '2026-04-23'],
    ['Video Editor Licence', 'SW-003', 149, 200, 'Software', 'active', '2026-04-26'],
    ['CRM Add-on', 'SW-004', 199, 120, 'Software', 'active', '2026-04-29'],
    ['Laptop Sleeve 15"', 'ACC-010', 25, 160, 'Accessories', 'active', '2026-05-02'],
    ['Power Bank 20k', 'PWR-015', 45, 88, 'Accessories', 'active', '2026-05-05'],
    ['Monitor Arm', 'ARM-001', 69, 26, 'Accessories', 'active', '2026-05-08'],
    ['Fingerprint Reader', 'SEC-002', 55, 31, 'Hardware', 'active', '2026-05-11', ['featured']],
    ['Label Printer', 'PRN-003', 139, 6, 'Hardware', 'draft', '2026-05-14', ['bestseller']],
    ['Conference Mic', 'MIC-009', 99, 19, 'Accessories', 'active', '2026-05-17', ['new']],
  ].map(([name, sku, price, stock, category, status, date, tags], index) => ({
    id: `p-${index + 6}`,
    name: name as string,
    sku: sku as string,
    price: price as number,
    stock: stock as number,
    category: category as string,
    status: status as Product['status'],
    ...(tags ? { tags: tags as string[] } : {}),
    createdAt: `${date}T09:00:00.000Z`,
  })),
]

function loadDb(): MockDb {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw) as MockDb
  } catch {
    // fall through to seed
  }
  return { users: seedUsers, products: seedProducts }
}

function saveDb(db: MockDb): void {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch {
    // storage unavailable; mutations still apply in memory for this session
  }
}

let db = loadDb()

function delay(ms = 250): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function list<T extends { name: string; createdAt: string }>(rows: T[], params: ListParams): ListResult<T> {
  const search = (params.search ?? '').trim().toLowerCase()
  let filtered = search ? rows.filter((r) => r.name.toLowerCase().includes(search)) : [...rows]
  if (params.status) filtered = filtered.filter((r) => (r as unknown as Record<string, unknown>).status === params.status)
  if (params.role) filtered = filtered.filter((r) => ((r as unknown as Record<string, unknown>).roles as string[] | undefined)?.includes(params.role!))
  if (params.category) filtered = filtered.filter((r) => (r as unknown as Record<string, unknown>).category === params.category)
  if (params.from) filtered = filtered.filter((r) => r.createdAt.slice(0, 10) >= params.from!)
  if (params.to) filtered = filtered.filter((r) => r.createdAt.slice(0, 10) <= params.to!)
  if (params.sortBy) {
    const dir = params.sortDir === 'desc' ? -1 : 1
    filtered.sort((a, b) => {
      const av = String(a[params.sortBy as keyof T] ?? '')
      const bv = String(b[params.sortBy as keyof T] ?? '')
      return av.localeCompare(bv) * dir
    })
  } else {
    filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
  const page = params.page ?? 1
  const pageSize = params.pageSize ?? 10
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  return { items: filtered.slice((page - 1) * pageSize, page * pageSize), meta: { total: filtered.length, page, pageSize, totalPages } }
}

const mockUsers: Record<string, { password: string; user: Omit<AuthUser, 'permissions'> }> = {
  'admin@example.com': {
    password: 'admin123',
    user: { id: 'u-1', name: 'Ava Admin', email: 'admin@example.com', roles: ['admin'], activeRole: 'admin' },
  },
  'viewer@example.com': {
    password: 'viewer123',
    user: { id: 'u-2', name: 'Ben Viewer', email: 'viewer@example.com', roles: ['viewer'], activeRole: 'viewer' },
  },
  'multi@example.com': {
    password: 'multi123',
    user: { id: 'u-31', name: 'Mia Multi', email: 'multi@example.com', roles: ['manager', 'editor'], activeRole: null },
  },
}

export const mockApi = {
  async login(email: string, password: string): Promise<{ user: AuthUser; token: string }> {
    await delay()
    const found = mockUsers[email.toLowerCase()]
    if (!found || found.password !== password) throw new Error('Invalid email or password.')
    // Permissions come from the stored role definitions, so editing a role
    // on the Roles page changes what the next login can see and do.
    // A user with several roles gets no permissions yet — they pick the
    // role to act as on /select-role first (activeRole null until then).
    const roles = found.user.roles
    const activeRole = roles.length === 1 ? roles[0] : null
    const user: AuthUser = {
      ...found.user,
      activeRole,
      permissions: activeRole ? permissionsForRoles([activeRole]) : [],
    }
    return { user, token: `mock_${user.id}_${Date.now()}` }
  },
  async me(user: AuthUser): Promise<AuthUser> {
    await delay(120)
    return user
  },
  async changePassword(): Promise<void> {
    await delay()
  },
  async dashboard(): Promise<DashboardStats> {
    await delay()
    return {
      users: db.users.length,
      products: db.products.length,
      revenue: 48230,
      orders: 1284,
      revenueSeries: [
        { month: 'Jan', value: 4200 },
        { month: 'Feb', value: 5100 },
        { month: 'Mar', value: 4800 },
        { month: 'Apr', value: 6300 },
        { month: 'May', value: 5900 },
        { month: 'Jun', value: 7400 },
      ],
      salesByCategory: [
        { label: 'Hardware', value: 44 },
        { label: 'Accessories', value: 36 },
        { label: 'Software', value: 20 },
      ],
      activity: [
        { id: 'a-1', actor: 'Ava Admin', action: 'created user Cara Manager', at: '2026-06-10T10:24:00.000Z' },
        { id: 'a-2', actor: 'Dev Editor', action: 'updated product USB-C Hub', at: '2026-06-09T15:02:00.000Z' },
        { id: 'a-3', actor: 'Cara Manager', action: 'changed price of Starter Laptop', at: '2026-06-08T11:40:00.000Z' },
        { id: 'a-4', actor: 'Ava Admin', action: 'exported users list', at: '2026-06-07T09:12:00.000Z' },
      ],
    }
  },
  async listUsers(params: ListParams): Promise<ListResult<User>> {
    await delay()
    return list(db.users, params)
  },
  async createUser(input: UserInput): Promise<User> {
    await delay()
    const user: User = { ...input, id: `u-${Date.now()}`, createdAt: new Date().toISOString() }
    db = { ...db, users: [user, ...db.users] }
    saveDb(db)
    logAudit('Create', `User — ${user.name}`)
    return user
  },
  async updateUser(id: string, input: UserInput): Promise<User> {
    await delay()
    const user = db.users.find((u) => u.id === id)
    if (!user) throw new Error('User not found.')
    const updated = { ...user, ...input }
    db = { ...db, users: db.users.map((u) => (u.id === id ? updated : u)) }
    saveDb(db)
    logAudit('Update', `User — ${updated.name}`)
    return updated
  },
  async deleteUser(id: string): Promise<void> {
    await delay()
    const user = db.users.find((u) => u.id === id)
    db = { ...db, users: db.users.filter((u) => u.id !== id) }
    saveDb(db)
    if (user) logAudit('Delete', `User — ${user.name}`)
  },
  async bulkUpdateUserStatus(ids: string[], status: User['status']): Promise<void> {
    await delay()
    db = { ...db, users: db.users.map((u) => (ids.includes(u.id) ? { ...u, status } : u)) }
    saveDb(db)
    logAudit('Update', `${ids.length} users → ${status}`)
  },
  async listProducts(params: ListParams): Promise<ListResult<Product>> {
    await delay()
    return list(db.products, params)
  },
  async createProduct(input: ProductInput): Promise<Product> {
    await delay()
    const product: Product = { ...input, id: `p-${Date.now()}`, createdAt: new Date().toISOString() }
    db = { ...db, products: [product, ...db.products] }
    saveDb(db)
    logAudit('Create', `Product — ${product.name}`)
    return product
  },
  async updateProduct(id: string, input: ProductInput): Promise<Product> {
    await delay()
    const product = db.products.find((p) => p.id === id)
    if (!product) throw new Error('Product not found.')
    const updated = { ...product, ...input }
    db = { ...db, products: db.products.map((p) => (p.id === id ? updated : p)) }
    saveDb(db)
    logAudit('Update', `Product — ${updated.name}`)
    return updated
  },
  async deleteProduct(id: string): Promise<void> {
    await delay()
    const product = db.products.find((p) => p.id === id)
    db = { ...db, products: db.products.filter((p) => p.id !== id) }
    saveDb(db)
    if (product) logAudit('Delete', `Product — ${product.name}`)
  },
  async bulkUpdateProductStatus(ids: string[], status: Product['status']): Promise<void> {
    await delay()
    db = { ...db, products: db.products.map((p) => (ids.includes(p.id) ? { ...p, status } : p)) }
    saveDb(db)
    logAudit('Update', `${ids.length} products → ${status}`)
  },
}
