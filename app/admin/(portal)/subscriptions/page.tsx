import { getAdminSubscriptions } from '@/lib/actions/database'
import { SubscriptionsTable } from '@/components/admin/subscriptions/subscriptions-table'

export default async function AdminSubscriptionsPage() {
  const subscriptions = await getAdminSubscriptions()
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Subscriptions</h1>
        <p className="text-muted-foreground">Manage student subscription plans</p>
      </div>
      <SubscriptionsTable subscriptions={subscriptions} />
    </div>
  )
}
