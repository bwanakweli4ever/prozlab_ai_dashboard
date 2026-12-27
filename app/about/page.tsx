import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { ProzLabLogo } from "@/components/prozlab-logo"
import { CONTRACT_POINTS, SERVICES } from "@/components/landing/it-services-content"
import { Button } from "@/components/ui/button"
import { BOOK_DEMO_URL } from "@/lib/constants"
import { CONTACT } from "@/lib/contact"

export const metadata: Metadata = {
  title: "About — Prozlab Consulting",
  description: "Prozlab runs IT, websites and software for businesses under one contract, with one team responsible for the result.",
}

/** Only quotes from real clients. */
const CLIENT_QUOTES = [
  {
    name: "David Almenderiz",
    quote:
      "Working with Prozlab has been an exceptional experience. Their expertise in technology and IT solutions has significantly improved my operational efficiency. The team's commitment to excellence is evident in every project.",
  },
  {
    name: "Stephen",
    quote:
      "Prozlab's innovative approach and attention to detail make them stand out. They not only delivered outstanding networking solutions but also provided strategic insights that transformed my business processes.",
  },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="Prozlab home">
            <ProzLabLogo size="md" />
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-slate-600 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-4 pb-20 pt-14 sm:px-6 sm:pb-28 sm:pt-20">
        <section className="max-w-3xl">
          <h1 className="text-[2.4rem] font-extrabold leading-[1.08] tracking-tight sm:text-[3.2rem]">
            We run IT, websites and software for businesses.
          </h1>
          <p className="mt-6 text-[18px] leading-relaxed text-slate-600">
            Prozlab does it under one contract. You deal with us, and we put the right people on the work. When
            something needs fixing, there is one team to call.
          </p>
        </section>

        <section aria-labelledby="how-we-work" className="mt-16 sm:mt-20">
          <h2 id="how-we-work" className="text-[1.6rem] font-bold tracking-tight sm:text-[1.9rem]">
            What you can rely on
          </h2>
          <dl className="mt-8 grid gap-8 md:grid-cols-3">
            {CONTRACT_POINTS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="min-w-0 border-t-2 border-slate-900 pt-5">
                <Icon className="h-6 w-6 text-brand" aria-hidden />
                <dt className="mt-4 text-[18px] font-semibold">{title}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-slate-600">{desc}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="what-we-do" className="mt-16 sm:mt-20">
          <h2 id="what-we-do" className="text-[1.6rem] font-bold tracking-tight sm:text-[1.9rem]">
            What we do
          </h2>
          <ul className="mt-6 grid gap-x-8 gap-y-3 text-[16px] text-slate-700 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map(({ icon: Icon, title }) => (
              <li key={title} className="flex items-center gap-3">
                <Icon className="h-5 w-5 shrink-0 text-brand" aria-hidden />
                {title}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="clients" className="mt-16 sm:mt-20">
          <h2 id="clients" className="text-[1.6rem] font-bold tracking-tight sm:text-[1.9rem]">
            What clients say
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {CLIENT_QUOTES.map(({ name, quote }) => (
              <figure key={name} className="flex min-w-0 flex-col justify-between rounded-2xl bg-slate-50 p-6 sm:p-8">
                <blockquote className="text-[16px] leading-relaxed text-slate-700">&ldquo;{quote}&rdquo;</blockquote>
                <figcaption className="mt-5 text-[14px] font-semibold text-slate-900">{name}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl bg-brand px-6 py-10 text-white sm:mt-20 sm:flex-row sm:items-center sm:px-10">
          <div>
            <h2 className="text-[1.5rem] font-bold leading-tight sm:text-[1.8rem]">Start with a 30-minute IT review.</h2>
            <p className="mt-2 text-[15px]">
              Or call{" "}
              <a href={CONTACT.phoneHref} className="whitespace-nowrap font-semibold underline underline-offset-4">
                {CONTACT.phone}
              </a>
            </p>
          </div>
          <Button asChild className="h-12 shrink-0 rounded-lg bg-white px-6 text-[15px] font-semibold text-brand-dark hover:bg-indigo-50">
            <a href={BOOK_DEMO_URL} target="_blank" rel="noopener noreferrer">
              Book your call
            </a>
          </Button>
        </section>

        <p className="mt-10 text-[15px] text-slate-600">
          Want to work for Prozlab?{" "}
          <Link href="/register" className="font-semibold text-brand underline underline-offset-4 hover:text-brand-dark">
            Apply online
          </Link>
        </p>
      </main>
    </div>
  )
}
