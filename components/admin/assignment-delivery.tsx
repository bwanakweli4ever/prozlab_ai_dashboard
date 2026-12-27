"use client"

import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { taskApi } from "@/lib/api"
import type { DeliveryStatus, TaskAssignmentResponse } from "@/types/api"

const OUTCOMES: Record<DeliveryStatus, string> = {
  sent: "sent",
  failed: "not sent, something went wrong",
  not_connected: "not connected yet",
  not_in_slack: "this pro hasn't joined with this email address",
}

const CHANNELS = [
  { key: "email", label: "Email", status: "email_status" },
  { key: "slack", label: "Slack", status: "slack_status" },
] as const

type Props = { assignment: TaskAssignmentResponse; token: string | null; onSent: () => void }

/** Whether the pro was told about an assignment, with a way to tell them again. */
export function AssignmentDelivery({ assignment, token, onSent }: Props) {
  const { toast } = useToast()
  const [sending, setSending] = useState(false)
  // A server restart can lose a message before its result is saved. Offer to send it after a minute.
  const [waitedLong, setWaitedLong] = useState(false)
  const waiting = !assignment.email_status || !assignment.slack_status

  useEffect(() => {
    setWaitedLong(false)
    if (!waiting) return
    const timer = setTimeout(() => setWaitedLong(true), 60000)
    return () => clearTimeout(timer)
  }, [waiting])

  const send = async (channel: "email" | "slack", label: string) => {
    if (!token) return
    setSending(true)
    try {
      await taskApi.sendAssignmentAgain(assignment.id, channel, token)
      toast({ title: `Sending by ${label}`, description: "The result shows here in a few seconds." })
      onSent()
    } catch (error) {
      toast({
        title: "Not sent",
        description: error instanceof Error ? error.message : "Try again",
        variant: "destructive",
      })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-1 border-t pt-3 text-sm">
      {CHANNELS.map(({ key, label, status }) => {
        const outcome = assignment[status]
        return (
          <div key={key} className="flex flex-wrap items-center gap-x-2">
            <span className="font-medium">{label}:</span>
            <span className={outcome === "failed" ? "text-red-600" : "text-muted-foreground"}>
              {outcome ? OUTCOMES[outcome] : waitedLong ? "not confirmed" : "sending"}
            </span>
            {(outcome || waitedLong) && (
              <Button size="sm" variant="link" className="h-auto p-0" disabled={sending} onClick={() => send(key, label)}>
                {outcome === "sent" ? "Send again" : "Try now"}
              </Button>
            )}
          </div>
        )
      })}
    </div>
  )
}
