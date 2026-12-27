"use client"

import { useCallback, useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { adminApi, authApi, taskApi } from "@/lib/api"
import { countByDay, isLikelySpam } from "@/lib/admin-stats"
import { AdminDashboardHome, type DashboardData, type DashboardProfile } from "@/components/admin/admin-dashboard-home"
import type { User } from "@/types/api"

const PAGE = 100

async function allUsers(token: string): Promise<User[]> {
  const users: User[] = []
  for (;;) {
    const batch = await authApi.getUsers(token, users.length, PAGE)
    if (!Array.isArray(batch)) throw new Error("Session expired. Please sign in again.")
    users.push(...batch)
    if (batch.length < PAGE) return users
  }
}

type RequestRow = {
  status: string
  created_at: string
  client_name?: string | null
  service_title?: string | null
  service_description?: string | null
}

async function allRequests(token: string): Promise<RequestRow[]> {
  const first = await taskApi.getServiceRequestsAdmin(token, 1, PAGE)
  if (!Array.isArray(first?.requests)) throw new Error("Unexpected response")
  const rows: RequestRow[] = [...first.requests]
  for (let page = 2; page <= (first.total_pages ?? 1); page++) {
    const next = await taskApi.getServiceRequestsAdmin(token, page, PAGE)
    rows.push(...(next?.requests ?? []))
  }
  return rows
}

/** Ids of the professionals with identity evidence on file. */
async function profilesWithIdentity(token: string): Promise<Set<string>> {
  const ids = new Set<string>()
  let totalPages = 1
  for (let page = 1; page <= totalPages; page++) {
    const data = await adminApi.getSkillVerifications(token, { page, pageSize: PAGE, category: "identity" })
    if (!Array.isArray(data?.profiles)) throw new Error("Unexpected response")
    data.profiles.forEach((p) => ids.add(String(p.id)))
    totalPages = data.total_pages || 1
  }
  return ids
}

export default function AdminDashboardPage() {
  const { token, user } = useAuth()
  const [data, setData] = useState<DashboardData | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    if (!token || !user?.is_superuser) return
    setRefreshing(true)
    const [users, profiles, requests, identity] = await Promise.allSettled([
      allUsers(token),
      adminApi.getAllProfilesForVerification(token) as Promise<DashboardProfile[]>,
      allRequests(token),
      profilesWithIdentity(token),
    ])

    const failed: string[] = []
    if (users.status === "rejected") failed.push("accounts")
    if (profiles.status === "rejected") failed.push("field experts")
    if (requests.status === "rejected") failed.push("client requests")
    if (identity.status === "rejected") failed.push("identity evidence")

    const real = requests.status === "fulfilled" ? requests.value.filter((r) => !isLikelySpam(r)) : null

    setData({
      accounts:
        users.status === "fulfilled"
          ? { total: users.value.length, perDay: countByDay(users.value.map((u) => u.created_at)) }
          : null,
      profiles: profiles.status === "fulfilled" ? profiles.value : null,
      requests:
        real && requests.status === "fulfilled"
          ? {
              total: real.length,
              open: real.filter((r) => r.status === "pending").length,
              completed: real.filter((r) => r.status === "completed").length,
              spam: requests.value.length - real.length,
              perDay: countByDay(real.map((r) => r.created_at)),
            }
          : null,
      withIdentity: identity.status === "fulfilled" ? identity.value : null,
      failed,
      loadedAt: new Date(),
    })
    setRefreshing(false)
  }, [token, user?.is_superuser])

  useEffect(() => {
    load()
  }, [load])

  if (user && !user.is_superuser) {
    return <div className="flex h-96 items-center justify-center text-slate-500">Superuser access required.</div>
  }
  if (!data) {
    return (
      <div className="flex h-96 items-center justify-center" role="status" aria-label="Loading dashboard">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    )
  }

  const adminName = user?.first_name || user?.email?.split("@")[0] || "Admin"
  return <AdminDashboardHome adminName={adminName} data={data} refreshing={refreshing} onRefresh={load} />
}
