import type { LucideIcon } from "lucide-react"
import { Bot, CloudUpload, Code, FileSignature, Globe, Headset, Network, Printer, Server, ShieldCheck, UserCheck } from "lucide-react"

export type ServiceItem = { icon: LucideIcon; title: string; note: string }

export const SERVICES: ServiceItem[] = [
  { icon: Headset, title: "Help desk", note: "Fast remote fixes" },
  { icon: Server, title: "System admin", note: "Microsoft 365 & Google" },
  { icon: Network, title: "Networks & Wi-Fi", note: "Firewalls, VPN, coverage" },
  { icon: ShieldCheck, title: "Security & backup", note: "MFA, protection, restores" },
  { icon: Printer, title: "Hardware & installs", note: "Set up on site" },
  { icon: CloudUpload, title: "Cloud & migrations", note: "Planned to minimize downtime" },
  { icon: Globe, title: "Websites & web apps", note: "Fast and mobile-ready" },
  { icon: Code, title: "Custom software", note: "Platforms, APIs and mobile apps" },
  { icon: Bot, title: "AI agents", note: "Answer, sort and draft" },
]

export type CaseStudy = {
  client: string
  url: string
  domain: string
  about: string
  built: string[]
  tags: string[]
  logo: string
}

/** Clients whose logos appear on the homepage. Only real clients. */
export type ClientLogo = { name: string; url: string; logo: string; width: number; height: number; showName?: boolean }

export const CLIENT_LOGOS: ClientLogo[] = [
  { name: "Fidloy", url: "https://fidloy.com", logo: "/images/clients/fidloy.png", width: 28, height: 28, showName: true },
  { name: "Mista", url: "https://mista.io", logo: "/images/clients/mista.svg", width: 30, height: 30 },
  { name: "Mad Indian Printing", url: "https://miprintco.com", logo: "/images/clients/miprintco.png", width: 85, height: 30 },
  { name: "Fabrice Visuals", url: "https://fabricevisuals.com", logo: "/images/clients/fabricevisuals.png", width: 102, height: 30 },
  { name: "Exatech IT Solutions", url: "https://exatechservices.com", logo: "/images/clients/exatech.png", width: 117, height: 30 },
]

/** Client work shown on the homepage. Facts only: add a client quote here once the client provides one. */
export const CASE_STUDIES: CaseStudy[] = [
  {
    client: "Fidloy",
    logo: "/images/clients/fidloy.png",
    url: "https://fidloy.com",
    domain: "fidloy.com",
    about: "An AI customer-success agent that helps SaaS companies win back inactive users and failed payments by email, SMS or WhatsApp.",
    built: [
      "Product website, SEO and launch videos",
      "Point-of-sale app for Windows",
      "Waiter mobile app",
      "Merchant accounts and sign-in",
    ],
    tags: ["Website", "Software", "Mobile app"],
  },
  {
    client: "Mista",
    logo: "/images/clients/mista.svg",
    url: "https://mista.io",
    domain: "mista.io",
    about: "Messaging, verification and voice APIs that businesses use to reach their customers.",
    built: [
      "Official SDKs for Go, Python and Node.js",
      "API documentation site",
      "Mista Call Assist, a mobile softphone app",
      "Developer examples for phone verification",
    ],
    tags: ["Software", "APIs", "Mobile app"],
  },
  {
    client: "Fabrice Visuals",
    logo: "/images/clients/fabricevisuals-icon.png",
    url: "https://fabricevisuals.com",
    domain: "fabricevisuals.com",
    about: "A Texas digital marketing agency offering websites, photography and brand videos to businesses in Dallas, Midland and Odessa.",
    built: [
      "Website design and build",
      "Online store",
      "SEO and hosting setup",
      "Consultation booking and contact forms",
    ],
    tags: ["Website", "Online store", "SEO"],
  },
]

/** What the client's contract with Prozlab covers. Shown on the homepage and the About page. */
export const CONTRACT_POINTS: { icon: LucideIcon; title: string; desc: string }[] = [
  { icon: FileSignature, title: "You sign with Prozlab", desc: "One agreement, with the scope and price in writing." },
  { icon: UserCheck, title: "We choose the right expert", desc: "You never have to search profiles or interview anyone." },
  { icon: ShieldCheck, title: "We answer for the result", desc: "We manage the work and stay on it until it's done." },
]

export const PROCESS_STEPS = [
  { title: "Book a 30-minute call", desc: "Tell us how your office works and what's slowing you down." },
  { title: "Sign one agreement", desc: "We review your setup and put the scope and a fixed price in writing." },
  { title: "We take it from there", desc: "Your named engineer handles requests, and we send someone on site when needed." },
]
