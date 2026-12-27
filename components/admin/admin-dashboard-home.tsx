"use client"

import Link from "next/link"
import {
  AlertTriangle,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { parseApiDate, type CountPoint } from "@/lib/admin-stats"
import { computeProfileCompletion } from "@/lib/profile-completion"
import { cn, getProfileImageUrl } from "@/lib/utils"

export interface DashboardProfile {
  id: string
  first_name: string
  last_name: string
  email: string
  location?: string | null
  verification_status: string
  profile_image_url?: string
  skills?: string[] | null
  resume_filename?: string | null
  created_at: string
}

export type DashboardData = {
  /** null means it could not be loaded, which is not the same as zero */
  accounts: { total: number; perDay: CountPoint[] } | null
  profiles: DashboardProfile[] | null
  requests: { total: number; open: number; completed: number; spam: number; perDay: CountPoint[] } | null
  withIdentity: Set<string> | null
  failed: string[]
  loadedAt: Date
}

const BRAND = "#6366F1"
const card = "min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

function daysAgo(value: string) {
  const date = parseApiDate(value)
  if (!date) return ""
  const days = Math.floor((Date.now() - date.getTime()) / 86400000)
  return days <= 0 ? "Today" : `${plural(days, "day")} ago`
}

function completion(p: DashboardProfile) {
  return computeProfileCompletion(p as unknown as Parameters<typeof computeProfileCompletion>[0]).percentage
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status === "verified"
      ? "bg-emerald-100 text-emerald-800"
      : status === "rejected"
        ? "bg-red-100 text-red-800"
        : "bg-amber-100 text-amber-900"
  return <span className={cn("rounded-full px-2 py-0.5 text-[12px] font-medium capitalize", tone)}>{status}</span>
}

function DayChart({ title, points, empty }: { title: string; points: CountPoint[] | undefined; empty: string }) {
  const total = points?.reduce((sum, p) => sum + p.count, 0) ?? 0
  return (
    <div className={card}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-slate-900">{title}</h2>
        <span className="text-[12px] text-slate-500">Last 7 days</span>
      </div>
      {!points ? (
        <p className="flex h-[180px] items-center justify-center text-[14px] text-slate-500">Couldn&apos;t load this.</p>
      ) : total === 0 ? (
        <p className="flex h-[180px] items-center justify-center text-[14px] text-slate-500">{empty}</p>
      ) : (
        <div className="h-[180px]" role="img" aria-label={`${title}: ${points.map((p) => `${p.label} ${p.count}`).join(", ")}`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={points} margin={{ left: -24, right: 4, top: 4 }}>
              <CartesianGrid vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: "#F8FAFC" }} />
              <Bar dataKey="count" name={title} fill={BRAND} radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export function AdminDashboardHome({
  adminName,
  data,
  refreshing,
  onRefresh,
}: {
  adminName: string
  data: DashboardData
  refreshing: boolean
  onRefresh: () => void
}) {
  const { accounts, profiles, requests, withIdentity } = data
  const verified = profiles?.filter((p) => p.verification_status === "verified")
  const pending = profiles?.filter((p) => p.verification_status === "pending")
  const unproven = verified && withIdentity ? verified.filter((p) => !withIdentity.has(String(p.id)) || !p.resume_filename) : null

  const show = (n: number | undefined | null) => (n === undefined || n === null ? "—" : n)
  const kpis = [
    { label: "Accounts", value: show(accounts?.total), note: "Everyone who signed up", icon: Users, href: "/admin/users" },
    {
      label: "Field experts",
      value: show(profiles?.length),
      note: verified ? `${verified.length} marked verified` : "Couldn't load",
      icon: BadgeCheck,
      href: "/admin/verifications",
    },
    {
      label: "Client requests",
      value: show(requests?.total),
      note: requests ? `${requests.open} open, ${requests.completed} completed` : "Couldn't load",
      icon: Briefcase,
      href: "/admin/tasks",
    },
    { label: "Waiting for review", value: show(pending?.length), note: "Field expert profiles", icon: Clock, href: "/admin/verifications" },
  ]

  const todo = [
    requests && requests.open > 0
      ? { text: `${plural(requests.open, "client request")} ${requests.open === 1 ? "needs" : "need"} a reply`, href: "/admin/tasks" }
      : null,
    pending && pending.length > 0
      ? { text: `${plural(pending.length, "profile")} waiting for your review`, href: "/admin/verifications" }
      : null,
    unproven && unproven.length > 0
      ? {
          text: `${plural(unproven.length, "verified profile")} ${unproven.length === 1 ? "has" : "have"} no ID or CV on file`,
          href: "/admin/verifications",
        }
      : null,
    requests && requests.spam > 0
      ? { text: `${plural(requests.spam, "request")} hidden as likely spam`, href: "/admin/tasks" }
      : null,
  ].filter((item): item is { text: string; href: string } => item !== null)

  const skillCounts = new Map<string, number>()
  profiles?.forEach((p) => p.skills?.forEach((s) => skillCounts.set(s, (skillCounts.get(s) ?? 0) + 1)))
  const topSkills = Array.from(skillCounts).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const recent = [...(profiles ?? [])]
    .sort((a, b) => (parseApiDate(b.created_at)?.getTime() ?? 0) - (parseApiDate(a.created_at)?.getTime() ?? 0))
    .slice(0, 6)

  return (
    <div className="space-y-6 pb-10 pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="mt-1 text-[14px] text-slate-600">Welcome back, {adminName}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[13px] text-slate-500">
            Updated {data.loadedAt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
          </span>
          <Button variant="outline" onClick={onRefresh} disabled={refreshing} className="border-slate-200 bg-white text-slate-700">
            {refreshing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            Refresh
          </Button>
        </div>
      </div>

      {data.failed.length > 0 && (
        <p role="alert" className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-[14px] text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Couldn&apos;t load {data.failed.join(", ")}. Those figures show as a dash. Press Refresh to try again.
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Link key={k.label} href={k.href} className={cn(card, "transition-colors hover:border-brand/40")}>
            <div className="flex items-start justify-between">
              <p className="text-[13px] font-medium text-slate-600">{k.label}</p>
              <k.icon className="h-4 w-4 text-slate-400" aria-hidden />
            </div>
            <p className="mt-2 text-[28px] font-bold leading-none tabular-nums text-slate-900">{k.value}</p>
            <p className="mt-2 text-[13px] text-slate-500">{k.note}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className={card}>
          <h2 className="mb-3 text-[15px] font-semibold text-slate-900">Needs your attention</h2>
          {todo.length > 0 ? (
            <ul className="space-y-2">
              {todo.map((item) => (
                <li key={item.text}>
                  <Link href={item.href} className="block rounded-xl bg-slate-50 px-3 py-2.5 text-[14px] text-slate-800 hover:bg-indigo-50">
                    {item.text}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[14px] text-slate-500">
              {data.failed.length > 0 ? "Some figures didn't load, so this list may be incomplete." : "Nothing is waiting for you."}
            </p>
          )}
        </div>
        <DayChart title="New accounts" points={accounts?.perDay} empty="No new accounts this week." />
        <DayChart title="Client requests" points={requests?.perDay} empty="No client requests this week." />
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className={cn(card, "lg:col-span-8")}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-slate-900">Newest field experts</h2>
            <Link href="/admin/verifications" className="text-[13px] font-medium text-brand hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-[14px]">
              <thead>
                <tr className="border-b border-slate-100 text-[12px] text-slate-500">
                  <th className="pb-2 font-medium">Name</th>
                  <th className="pb-2 font-medium">Location</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 text-right font-medium">Profile complete</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((p) => (
                  <tr key={p.id} className="border-b border-slate-50 last:border-0">
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={getProfileImageUrl(p.profile_image_url)} alt="" />
                          <AvatarFallback className="bg-slate-100 text-[12px] text-slate-600">
                            {p.first_name?.[0]}
                            {p.last_name?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-slate-900">
                            {p.first_name} {p.last_name}
                          </p>
                          <p className="text-[12px] text-slate-500">
                            {p.skills?.[0] || "No skills added"} · {daysAgo(p.created_at)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-slate-600">{p.location || "Not given"}</td>
                    <td className="py-3">
                      <StatusPill status={p.verification_status} />
                    </td>
                    <td className="py-3 text-right tabular-nums text-slate-700">{completion(p)}%</td>
                  </tr>
                ))}
                {recent.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-500">
                      {profiles ? "No field experts yet." : "Couldn't load field experts."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="min-w-0 space-y-4 lg:col-span-4">
          <div className={card}>
            <h2 className="mb-3 text-[15px] font-semibold text-slate-900">Most common skills</h2>
            {topSkills.length > 0 ? (
              <ul className="space-y-2">
                {topSkills.map(([name, count]) => (
                  <li key={name} className="flex justify-between gap-3 text-[14px] text-slate-700">
                    <span className="truncate">{name}</span>
                    <span className="font-medium tabular-nums text-slate-900">{count}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-slate-500">No field expert has added skills yet.</p>
            )}
          </div>
          <div className={card}>
            <h2 className="mb-3 text-[15px] font-semibold text-slate-900">Go to</h2>
            <ul className="space-y-1">
              {[
                { label: "Review field experts", href: "/admin/verifications", icon: CheckCircle2 },
                { label: "Check submitted evidence", href: "/admin/assessments", icon: ClipboardList },
                { label: "Fraud checks", href: "/admin/fraud", icon: ShieldCheck },
              ].map((a) => (
                <li key={a.href}>
                  <Link href={a.href} className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-[14px] text-slate-700 hover:bg-slate-50">
                    <a.icon className="h-4 w-4 text-brand" aria-hidden /> {a.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
