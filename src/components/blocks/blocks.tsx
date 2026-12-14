import { Check } from 'lucide-react'
import { Avatar } from '@/components/ui/display'
import { Card } from '@/components/ui/primitives'
import { formatDate, formatMoney } from '@/lib/utils/format'
import { StatCard } from '@/components/ui/StatCard'
import { ChartCard } from '@/components/ui/charts'
import { ActivityFeed } from '@/components/ui/ActivityTimeline'
import { readAudit } from '@/lib/audit'
import { Users } from 'lucide-react'

export function UserCard({ name, email, roles, status, color }: { name: string; email: string; roles: string[]; status: string; color?: string }) {
  return (
    <Card>
      <div className="d-flex align-items-center gap-3">
        <Avatar name={name} color={color} size={48} />
        <div className="flex-grow-1 min-w-0">
          <strong className="d-block text-truncate">{name}</strong>
          <span className="text-muted small d-block text-truncate">{email}</span>
          <span className="text-muted small">{roles.join(', ')}</span>
        </div>
        <span className={`badge ${status === 'active' ? 'text-bg-success' : 'text-bg-secondary'}`}>{status}</span>
      </div>
    </Card>
  )
}

export function ProductCard({ name, sku, price, stock, category }: { name: string; sku: string; price: number; stock: number; category: string }) {
  return (
    <Card>
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <strong className="d-block">{name}</strong>
          <span className="text-muted small d-block">
            {sku} · {category}
          </span>
        </div>
        <strong>{formatMoney(price)}</strong>
      </div>
      <p className="mb-0 mt-2">
        <span className={`badge ${stock > 0 ? 'text-bg-success' : 'text-bg-danger'}`}>{stock > 0 ? `${stock} in stock` : 'Out of stock'}</span>
      </p>
    </Card>
  )
}

export function StatsBlock({ users, products, revenue, orders }: { users: number; products: number; revenue: number; orders: number }) {
  return (
    <div className="row g-3">
      <div className="col-6 col-xl-3">
        <StatCard title="Users" value={String(users)} icon={Users} />
      </div>
      <div className="col-6 col-xl-3">
        <StatCard title="Products" value={String(products)} icon={Users} />
      </div>
      <div className="col-6 col-xl-3">
        <StatCard title="Revenue" value={formatMoney(revenue)} icon={Users} />
      </div>
      <div className="col-6 col-xl-3">
        <StatCard title="Orders" value={String(orders)} icon={Users} />
      </div>
    </div>
  )
}

export function PricingBlock({ onChoose }: { onChoose?: (plan: string) => void }) {
  const plans = [
    { name: 'Starter', price: '$0', features: ['3 users', 'Basic tables', 'Community support'], featured: false },
    { name: 'Pro', price: '$29', features: ['Unlimited users', 'Exports + filters', 'Priority support'], featured: true },
    { name: 'Team', price: '$79', features: ['Everything in Pro', 'SSO + audit log', 'Dedicated support'], featured: false },
  ]
  return (
    <div className="row g-3">
      {plans.map((plan) => (
        <div className="col-12 col-md-4" key={plan.name}>
          <Card title={plan.name} className={plan.featured ? 'border-primary' : undefined}>
            <h2>
              {plan.price}
              <span className="text-muted small"> / mo</span>
            </h2>
            <ul className="list-unstyled">
              {plan.features.map((feature) => (
                <li key={feature} className="d-flex gap-2 py-1">
                  <Check size={16} className="text-success flex-shrink-0" /> {feature}
                </li>
              ))}
            </ul>
            <button type="button" className={`btn w-100 ${plan.featured ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => onChoose?.(plan.name)}>
              Choose {plan.name}
            </button>
          </Card>
        </div>
      ))}
    </div>
  )
}

export function InvoiceBlock({ number, date, items, total }: { number: string; date: string; items: { label: string; amount: number }[]; total: number }) {
  return (
    <Card title={`Invoice ${number}`}>
      <p className="text-muted">Issued {formatDate(date)}</p>
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col" className="text-end">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.label}>
              <td>{item.label}</td>
              <td className="text-end">{formatMoney(item.amount)}</td>
            </tr>
          ))}
          <tr>
            <td>
              <strong>Total</strong>
            </td>
            <td className="text-end">
              <strong>{formatMoney(total)}</strong>
            </td>
          </tr>
        </tbody>
      </table>
    </Card>
  )
}

export function ProfileHeaderBlock({ name, email, role, joined }: { name: string; email: string; role: string; joined: string }) {
  return (
    <Card>
      <div className="d-flex align-items-center gap-3 flex-wrap">
        <Avatar name={name} size={64} />
        <div className="flex-grow-1">
          <h4 className="mb-0">{name}</h4>
          <span className="text-muted d-block">
            {email} · {role}
          </span>
          <span className="text-muted small">Joined {formatDate(joined)}</span>
        </div>
        <button type="button" className="btn btn-outline-primary">
          Edit profile
        </button>
      </div>
    </Card>
  )
}

export function DashboardHomeBlock() {
  return (
    <div>
      <StatsBlock users={128} products={64} revenue={48230} orders={1284} />
      <div className="row g-3 mt-1">
        <div className="col-12 col-lg-8">
          <ChartCard title="Revenue" kind="area" categories={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']} series={[{ name: 'Revenue', data: [4200, 5100, 4800, 6300, 5900, 7400] }]} />
        </div>
        <div className="col-12 col-lg-4">
          <ChartCard title="Sales by category" kind="donut" categories={['Hardware', 'Accessories', 'Software']} series={[44, 36, 20]} />
        </div>
      </div>
    </div>
  )
}

export function AuthBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card shadow-sm w-100" style={{ maxWidth: 420 }}>
      <div className="card-body p-4">
        <h1 className="h4 mb-3">{title}</h1>
        {children}
      </div>
    </div>
  )
}

/** Activity feed block — live audit entries, newest first, with the slide-in animation. */
export function ActivityFeedBlock({ limit = 6 }: { limit?: number }) {
  return <ActivityFeed items={readAudit()} limit={limit} title="Recent activity" />
}
