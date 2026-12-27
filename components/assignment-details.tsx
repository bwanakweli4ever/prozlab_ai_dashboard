import type { AssignmentDetails as Details } from "@/types/api"

type Props = {
  details: Details & {
    schedule_text?: string | null
    assignment_notes?: string | null
    estimated_hours?: number | null
    proposed_rate?: number | null
    due_date?: string | null
  }
  /** What the professional was asked to do */
  brief: string
}

const LINK = "break-words text-brand underline-offset-2 hover:underline"

/** Everything a professional needs for a job. Shown to them and to admins. */
export function AssignmentDetails({ details, brief }: Props) {
  const { contact_name, contact_phone, contact_email, site_address, tools_needed } = details
  const hasContact = contact_name || contact_phone || contact_email

  return (
    <div className="space-y-4 text-sm">
      <p className="whitespace-pre-line text-muted-foreground">{brief}</p>

      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        <div>
          <dt className="font-medium">When</dt>
          <dd className="text-muted-foreground">
            {details.schedule_text ||
              (details.due_date ? `Due ${new Date(details.due_date).toLocaleDateString()}` : "To be confirmed")}
          </dd>
        </div>
        <div>
          <dt className="font-medium">Where</dt>
          <dd className="text-muted-foreground">
            {details.is_remote ? (
              "Remote"
            ) : site_address ? (
              <a
                className={LINK}
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site_address)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {site_address}
              </a>
            ) : (
              "To be confirmed"
            )}
          </dd>
        </div>
        {hasContact && (
          <div>
            <dt className="font-medium">Contact</dt>
            <dd className="flex flex-col text-muted-foreground">
              {contact_name}
              {contact_phone && (
                <a className={LINK} href={`tel:${contact_phone.replace(/[^\d+]/g, "")}`}>
                  {contact_phone}
                </a>
              )}
              {contact_email && (
                <a className={LINK} href={`mailto:${contact_email}`}>
                  {contact_email}
                </a>
              )}
            </dd>
          </div>
        )}
        {(details.estimated_hours || details.proposed_rate) && (
          <div>
            <dt className="font-medium">Hours and rate</dt>
            <dd className="text-muted-foreground">
              {[
                details.estimated_hours && `${details.estimated_hours} hours`,
                details.proposed_rate && `$${details.proposed_rate} per hour`,
              ]
                .filter(Boolean)
                .join(", ")}
            </dd>
          </div>
        )}
      </dl>

      {tools_needed && tools_needed.length > 0 && (
        <div>
          <p className="font-medium">Tools to bring</p>
          <ul className="mt-1 list-disc pl-5 text-muted-foreground">
            {tools_needed.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
        </div>
      )}

      {details.assignment_notes && (
        <div className="rounded-md bg-muted p-3">
          <p className="mb-1 font-medium">Notes</p>
          <p className="whitespace-pre-line text-muted-foreground">{details.assignment_notes}</p>
        </div>
      )}
    </div>
  )
}
