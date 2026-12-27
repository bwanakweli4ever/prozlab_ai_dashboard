"use client"

import { useCallback, useEffect, useState } from "react"
import { Archive, ArchiveRestore, Loader2, Pencil, Plus, Search, UserPlus } from "lucide-react"

import { AssignmentFormDialog } from "@/components/admin/assignment-form-dialog"
import { CompanyFormDialog } from "@/components/admin/company-form-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"
import { taskApi } from "@/lib/api"
import type { Company } from "@/types/api"

export default function AdminCompaniesPage() {
  const { token } = useAuth()
  const { toast } = useToast()
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [search, setSearch] = useState("")
  const [showArchived, setShowArchived] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Company | null>(null)
  const [assignTo, setAssignTo] = useState<Company | null>(null)

  const load = useCallback(async () => {
    if (!token) return
    try {
      setCompanies(await taskApi.getCompanies(token))
      setFailed(false)
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  const setActive = async (company: Company, is_active: boolean) => {
    if (!token) return
    try {
      await taskApi.saveCompany({ ...company, is_active }, token, company.id)
      toast({ title: is_active ? "Company restored" : "Company archived" })
      await load()
    } catch (error) {
      toast({
        title: "Not changed",
        description: error instanceof Error ? error.message : "Try again",
        variant: "destructive",
      })
    }
  }

  const query = search.trim().toLowerCase()
  const archivedCount = companies.filter((c) => !c.is_active).length
  const visible = companies.filter(
    (c) =>
      c.is_active !== showArchived &&
      [c.name, c.address, c.contact_name].some((value) => value?.toLowerCase().includes(query) || !query),
  )

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Companies</h1>
          <p className="text-[14px] text-slate-500">The clients you send pros to. Only admins see this list.</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> Add company
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9"
            aria-label="Search companies"
            placeholder="Search companies"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {(archivedCount > 0 || showArchived) && (
          <Button variant="outline" aria-pressed={showArchived} onClick={() => setShowArchived((on) => !on)}>
            {showArchived ? "Back to companies" : `Show archived (${archivedCount})`}
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {showArchived ? "Archived" : "Companies"} ({visible.length})
          </CardTitle>
          <CardDescription>Assign a pro from here, or from a client request in Task Management.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-brand" />
            </div>
          ) : failed ? (
            <div className="space-y-3 py-8 text-center text-sm text-slate-500">
              <p>Couldn&apos;t load your companies.</p>
              <Button variant="outline" onClick={load}>
                Try again
              </Button>
            </div>
          ) : visible.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              {query ? "No companies match your search." : showArchived ? "Nothing archived." : "No companies yet. Add your first one."}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {visible.map((company) => (
                <li key={company.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
                  <div className="min-w-0 space-y-0.5 text-[13px] text-slate-500">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-900">
                      {company.name}
                      <Badge variant="outline">
                        {company.assignments_count} {company.assignments_count === 1 ? "assignment" : "assignments"}
                      </Badge>
                    </p>
                    {company.address && <p>{company.address}</p>}
                    <p className="break-words">
                      {[company.contact_name, company.contact_phone, company.contact_email].filter(Boolean).join(" · ") ||
                        "No contact yet"}
                    </p>
                    {company.notes && <p className="whitespace-pre-line">{company.notes}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {company.is_active && (
                      <Button size="sm" onClick={() => setAssignTo(company)}>
                        <UserPlus className="mr-1 h-3 w-3" /> Assign a pro
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditing(company)
                        setFormOpen(true)
                      }}
                    >
                      <Pencil className="mr-1 h-3 w-3" /> Edit
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setActive(company, !company.is_active)}>
                      {company.is_active ? (
                        <Archive className="mr-1 h-3 w-3" />
                      ) : (
                        <ArchiveRestore className="mr-1 h-3 w-3" />
                      )}
                      {company.is_active ? "Archive" : "Restore"}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <CompanyFormDialog open={formOpen} onOpenChange={setFormOpen} token={token} company={editing} onSaved={load} />
      <AssignmentFormDialog
        open={assignTo !== null}
        onOpenChange={(open) => !open && setAssignTo(null)}
        token={token}
        companyId={assignTo?.id}
        onAssigned={load}
      />
    </div>
  )
}
