import { ProfileSection } from '@/components/dashboard/settings/profile-section'
import { PreferencesForm } from '@/components/dashboard/settings/preferences-form'
import { SubscriptionSection } from '@/components/dashboard/settings/subscription-section'

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your account and preferences.</p>
      </div>

      <div className="space-y-6 max-w-2xl">
        <ProfileSection />
        <PreferencesForm />
        <SubscriptionSection />
      </div>
    </div>
  )
}
