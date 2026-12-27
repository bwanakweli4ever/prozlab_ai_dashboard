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
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { taskApi } from "@/lib/api"
import type { Company } from "@/types/api"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  token: string | null
  /** Leave out to add a new company */
  company?: Company | null
  onSaved: () => void
}

const FIELDS = [
  { key: "name", label: "Company name", max: 200, required: true },
  { key: "address", label: "Address", max: 500 },
  { key: "contact_name", label: "Contact person", max: 120 },
  { key: "contact_phone", label: "Contact phone", max: 40, type: "tel" },
  { key: "contact_email", label: "Contact email", max: 255, type: "email" },
] as const

const EMPTY = { name: "", address: "", contact_name: "", contact_phone: "", contact_email: "", notes: "" }

export function CompanyFormDialog({ open, onOpenChange, token, company, onSaved }: Props) {
  const { toast } = useToast()
  const [values, setValues] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setValues({
      name: company?.name ?? "",
      address: company?.address ?? "",
      contact_name: company?.contact_name ?? "",
      contact_phone: company?.contact_phone ?? "",
      contact_email: company?.contact_email ?? "",
      notes: company?.notes ?? "",
    })
  }, [open, company])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!token) return
    setSaving(true)
    try {
      await taskApi.saveCompany({ ...values, is_active: company?.is_active ?? true }, token, company?.id)
      toast({ title: company ? "Company updated" : "Company added" })
      onOpenChange(false)
      onSaved()
    } catch (error) {
      toast({
        title: "Company not saved",
        description: error instanceof Error ? error.message : "Try again",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{company ? "Edit company" : "Add a company"}</DialogTitle>
          <DialogDescription>
            The address and contact are filled in for you each time you assign someone to this company.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {FIELDS.map((field) => (
            <div key={field.key} className="space-y-1.5">
              <Label htmlFor={`company-${field.key}`}>{field.label}</Label>
              <Input
                id={`company-${field.key}`}
                type={"type" in field ? field.type : "text"}
                maxLength={field.max}
                required={"required" in field}
                value={values[field.key]}
                onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.target.value }))}
              />
            </div>
          ))}
          <div className="space-y-1.5">
            <Label htmlFor="company-notes">Notes (only admins see these)</Label>
            <Textarea
              id="company-notes"
              rows={3}
              maxLength={5000}
              value={values.notes}
              onChange={(e) => setValues((v) => ({ ...v, notes: e.target.value }))}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !values.name.trim()}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save company
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
