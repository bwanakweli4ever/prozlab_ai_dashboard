"use client"

import { EmailDeliveryCard } from "@/components/admin/email-delivery-card"
import { ProfileReminderCard } from "@/components/admin/profile-reminder-card"

/** Only settings that really do something belong here. Everything else is set on the server. */
export default function AdminSettingsPage() {
  return (
    <div className="mx-2 flex flex-col gap-6 pt-6 sm:mx-4 md:mx-6 lg:mx-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Email delivery and profile reminders.</p>
      </div>
      <EmailDeliveryCard />
      <ProfileReminderCard />
    </div>
  )
}
