"use client"

import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { prozProfilesApi, taskApi } from "@/lib/api"
import type { Company, ServiceRequestResponse } from "@/types/api"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  token: string | null
  /** The client request this is for. Leave out to assign someone straight to a company. */
  request?: ServiceRequestResponse | null
  /** Choices already made before the form opened */
  professionalId?: string
  companyId?: string
  onAssigned: () => void
}

type Professional = { id: string; first_name?: string; last_name?: string; location?: string | null }

const NEW_COMPANY = "new"
// Requests from clients who gave no email address are saved with a stand-in at this domain
const PLACEHOLDER_EMAIL = "@requests.prozlab.com"

const US_TIME_ZONES: [string, string][] = [
  ["America/New_York", "Eastern"],
  ["America/Chicago", "Central"],
  ["America/Denver", "Mountain"],
  ["America/Phoenix", "Arizona"],
  ["America/Los_Angeles", "Pacific"],
  ["America/Anchorage", "Alaska"],
  ["Pacific/Honolulu", "Hawaii"],
]

function timeZoneOptions(): [string, string][] {
  const mine = Intl.DateTimeFormat().resolvedOptions().timeZone
  if (!mine || US_TIME_ZONES.some(([zone]) => zone === mine)) return US_TIME_ZONES
  return [...US_TIME_ZONES, [mine, `${mine.replace(/_/g, " ")} (yours)`]]
}

const EMPTY = {
  companyId: "",
  newCompanyName: "",
  professionalId: "",
  title: "",
  brief: "",
  tools: "",
  place: "on_site",
  address: "",
  contactName: "",
  contactPhone: "",
  contactEmail: "",
  startsAt: "",
  endsAt: "",
  timeZone: "America/Chicago",
  hours: "",
  rate: "",
  notes: "",
}

/** Every verified pro, by name. The search returns at most 50 at a time. */
async function loadVerifiedPros(token: string): Promise<Professional[]> {
  const page = (number: number) =>
    prozProfilesApi.searchProfiles({ page: number, page_size: 50, verification_status: "verified" }, token)
  const first = await page(1)
  const others = await Promise.all(Array.from({ length: Math.max(0, first.total_pages - 1) }, (_, i) => page(i + 2)))
  return [first, ...others].flatMap((result) => result.profiles).sort((a, b) => fullName(a).localeCompare(fullName(b)))
}

const fullName = (pro: Professional) => `${pro.first_name ?? ""} ${pro.last_name ?? ""}`.trim()

const companyDetails = (company: Company) => ({
  companyId: company.id,
  address: company.address ?? "",
  contactName: company.contact_name ?? "",
  contactPhone: company.contact_phone ?? "",
  contactEmail: company.contact_email ?? "",
})

export function AssignmentFormDialog({
  open,
  onOpenChange,
  token,
  request,
  professionalId,
  companyId,
  onAssigned,
}: Props) {
  const { toast } = useToast()
  const [values, setValues] = useState(EMPTY)
  const [companies, setCompanies] = useState<Company[]>([])
  const [professionals, setProfessionals] = useState<Professional[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const set = (changes: Partial<typeof EMPTY>) => setValues((v) => ({ ...v, ...changes }))

  useEffect(() => {
    if (!open || !token) return
    let ignore = false

    const load = async () => {
      setLoading(true)
      setError("")
      setValues(EMPTY)
      try {
        const [allCompanies, found] = await Promise.all([
          taskApi.getCompanies(token),
          loadVerifiedPros(token),
        ])
        if (ignore) return
        const active = allCompanies.filter((c) => c.is_active)
        setCompanies(active)
        setProfessionals(found)

        const start = { ...EMPTY, professionalId: professionalId ?? "" }
        const known = active.find((c) =>
          companyId ? c.id === companyId : c.name.toLowerCase() === request?.company_name?.trim().toLowerCase(),
        )
        if (request) start.brief = request.service_description
        if (known) {
          Object.assign(start, companyDetails(known))
        } else if (request) {
          Object.assign(start, {
            companyId: NEW_COMPANY,
            newCompanyName: request.company_name === "Not specified" ? "" : request.company_name ?? "",
            address: request.location_preference ?? "",
            contactName: request.client_name ?? "",
            contactPhone: request.client_phone ?? "",
            contactEmail: request.client_email?.endsWith(PLACEHOLDER_EMAIL) ? "" : request.client_email ?? "",
          })
        } else if (active.length === 0) {
          start.companyId = NEW_COMPANY
        }
        setValues(start)
      } catch (error) {
        if (ignore) return
        toast({
          title: "Couldn't load companies and professionals",
          description: error instanceof Error ? error.message : "Close this and try again.",
          variant: "destructive",
        })
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [open, token, request, professionalId, companyId, toast])

  const chooseCompany = (id: string) => {
    if (!id) return // the list reports an empty choice while its options change
    const company = companies.find((c) => c.id === id)
    set(
      company
        ? companyDetails(company)
        : { companyId: NEW_COMPANY, address: "", contactName: "", contactPhone: "", contactEmail: "" },
    )
  }

  const isNewCompany = values.companyId === NEW_COMPANY
  const isOnSite = values.place === "on_site"
  const ready = values.professionalId && values.companyId && (!isNewCompany || values.newCompanyName.trim())

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!token || !ready) return
    setSaving(true)
    setError("")
    try {
      const saved = await taskApi.assignTaskToProfessional(
        {
          service_request_id: request?.id,
          company_id: isNewCompany ? undefined : values.companyId,
          new_company_name: isNewCompany ? values.newCompanyName : undefined,
          proz_id: values.professionalId,
          service_title: request ? undefined : values.title,
          brief: values.brief,
          tools_needed: values.tools.split(/[\n,]/),
          is_remote: !isOnSite,
          site_address: isOnSite ? values.address : "",
          contact_name: values.contactName,
          contact_phone: values.contactPhone,
          contact_email: values.contactEmail,
          starts_at: values.startsAt || undefined,
          ends_at: values.endsAt || undefined,
          time_zone: values.startsAt ? values.timeZone : undefined,
          estimated_hours: values.hours ? Number(values.hours) : undefined,
          proposed_rate: values.rate ? Number(values.rate) : undefined,
          assignment_notes: values.notes,
        },
        token,
      )
      toast({
        title: "Assigned",
        description: `${saved.professional_name} is being told by email and Slack.`,
      })
      onOpenChange(false)
      onAssigned()
    } catch (error) {
      setError(error instanceof Error ? error.message : "Please try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{request ? `Assign a pro: ${request.service_title}` : "New assignment"}</DialogTitle>
          <DialogDescription>
            The pro gets these details by email and Slack, and sees them in their dashboard.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-brand" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="assign-company">Company</Label>
                <Select value={values.companyId} onValueChange={chooseCompany}>
                  <SelectTrigger id="assign-company">
                    <SelectValue placeholder="Choose a company" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    <SelectItem value={NEW_COMPANY}>Add a new company</SelectItem>
                    {companies.map((company) => (
                      <SelectItem key={company.id} value={company.id}>
                        {company.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="assign-pro">Pro</Label>
                <Select value={values.professionalId} onValueChange={(id) => id && set({ professionalId: id })}>
                  <SelectTrigger id="assign-pro">
                    <SelectValue placeholder="Choose a verified pro" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {professionals.map((pro) => (
                      <SelectItem key={pro.id} value={pro.id}>
                        {[fullName(pro), pro.location].filter(Boolean).join(", ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isNewCompany && (
              <div className="space-y-1.5">
                <Label htmlFor="assign-new-company">New company name</Label>
                <Input
                  id="assign-new-company"
                  required
                  maxLength={200}
                  value={values.newCompanyName}
                  onChange={(e) => set({ newCompanyName: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  Saved to your companies with the address and contact below.
                </p>
              </div>
            )}

            {!request && (
              <div className="space-y-1.5">
                <Label htmlFor="assign-title">Job title</Label>
                <Input
                  id="assign-title"
                  required
                  maxLength={200}
                  placeholder="Office Wi-Fi repair"
                  value={values.title}
                  onChange={(e) => set({ title: e.target.value })}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="assign-brief">Brief</Label>
              <Textarea
                id="assign-brief"
                required
                rows={4}
                maxLength={5000}
                placeholder="What needs doing, and what done looks like"
                value={values.brief}
                onChange={(e) => set({ brief: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="assign-tools">Tools needed (one per line)</Label>
              <Textarea
                id="assign-tools"
                rows={3}
                placeholder={"Ladder\nCable tester"}
                value={values.tools}
                onChange={(e) => set({ tools: e.target.value })}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
              <div className="space-y-1.5">
                <Label htmlFor="assign-place">Place</Label>
                <Select value={values.place} onValueChange={(place) => set({ place })}>
                  <SelectTrigger id="assign-place">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="on_site">On site</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {isOnSite && (
                <div className="space-y-1.5">
                  <Label htmlFor="assign-address">Address</Label>
                  <Input
                    id="assign-address"
                    required
                    maxLength={500}
                    value={values.address}
                    onChange={(e) => set({ address: e.target.value })}
                  />
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="assign-contact">Contact person</Label>
                <Input
                  id="assign-contact"
                  maxLength={120}
                  value={values.contactName}
                  onChange={(e) => set({ contactName: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="assign-phone">Contact phone</Label>
                <Input
                  id="assign-phone"
                  type="tel"
                  maxLength={40}
                  value={values.contactPhone}
                  onChange={(e) => set({ contactPhone: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="assign-email">Contact email</Label>
                <Input
                  id="assign-email"
                  type="email"
                  value={values.contactEmail}
                  onChange={(e) => set({ contactEmail: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="assign-start">Starts</Label>
                <Input
                  id="assign-start"
                  type="datetime-local"
                  required={Boolean(values.endsAt)}
                  value={values.startsAt}
                  onChange={(e) => set({ startsAt: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="assign-end">Ends</Label>
                <Input
                  id="assign-end"
                  type="datetime-local"
                  min={values.startsAt || undefined}
                  value={values.endsAt}
                  onChange={(e) => set({ endsAt: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="assign-zone">Time zone at the job</Label>
                <Select value={values.timeZone} onValueChange={(timeZone) => set({ timeZone })}>
                  <SelectTrigger id="assign-zone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeZoneOptions().map(([zone, label]) => (
                      <SelectItem key={zone} value={zone}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="assign-hours">Estimated hours (optional)</Label>
                <Input
                  id="assign-hours"
                  type="number"
                  min={0}
                  step="0.5"
                  value={values.hours}
                  onChange={(e) => set({ hours: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="assign-rate">Pay per hour in USD (optional)</Label>
                <Input
                  id="assign-rate"
                  type="number"
                  min={0}
                  step="0.01"
                  value={values.rate}
                  onChange={(e) => set({ rate: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="assign-notes">Notes for the pro (optional)</Label>
              <Textarea
                id="assign-notes"
                rows={2}
                maxLength={5000}
                placeholder="Parking, access codes, dress code"
                value={values.notes}
                onChange={(e) => set({ notes: e.target.value })}
              />
            </div>

            {error && (
              <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
                Not assigned. {error}
              </p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving || !ready}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Assign and notify
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
