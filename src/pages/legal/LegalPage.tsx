import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { Logo } from '../../components/ui/Logo'

interface Section {
  heading: string
  body: string[]
}

interface LegalDocument {
  title: string
  intro: string
  sections: Section[]
}

const REPO = 'https://github.com/eamodu00/my-opencode-site'

const PRIVACY: LegalDocument = {
  title: 'Privacy policy',
  intro:
    'This policy describes what EDGELOG stores, where it is stored, and what control you have over it. It reflects the current build of the application.',
  sections: [
    {
      heading: 'Account data',
      body: [
        'Creating an account stores your email address with Supabase Auth. If you provide a name at sign-up, it is stored as account metadata. Authentication tokens are kept in your browser by the Supabase client so you stay signed in.',
        'Passwords are handled by Supabase Auth and are never stored in the journal database in readable form.',
      ],
    },
    {
      heading: 'Journal data',
      body: [
        'Trades you enter — pair, direction, session, setup, prices, position size, risk, notes and timestamps — are stored in a Supabase Postgres table and linked to your account ID.',
        'Row-level security policies restrict reading, creating, updating and deleting rows to the account that owns them. The public anon key used by the browser cannot bypass those policies.',
      ],
    },
    {
      heading: 'Demo and local data',
      body: [
        'The demo journal uses generated sample trades held in your browser session, and is cleared when the session ends. Demo trades are never written to the cloud.',
        'Trade records saved by earlier versions of this app in browser local storage are left untouched. They are not uploaded automatically. A deliberate, explicit migration is the only way those records would reach an account.',
      ],
    },
    {
      heading: 'Processors and tracking',
      body: [
        'Supabase provides authentication and database hosting. The static site is served by a hosting provider. Those providers process data on our behalf to run the service.',
        'This build contains no advertising trackers and no third-party analytics scripts.',
      ],
    },
    {
      heading: 'Retention and your choices',
      body: [
        'Trades remain until you delete them in the journal or request deletion of your account. Account deletion is not yet self-service.',
        'To request export or deletion of your account data, open an issue on the project repository. Requests are handled manually until a self-service flow exists.',
      ],
    },
  ],
}

const TERMS: LegalDocument = {
  title: 'Terms of use',
  intro:
    'These terms cover your use of EDGELOG. By creating an account you accept them. They describe a record-keeping tool, not a financial service.',
  sections: [
    {
      heading: 'What EDGELOG is',
      body: [
        'EDGELOG is a trading journal. It records the trades you enter and derives statistics such as R multiples, win rate and profit factor from those records.',
        'It does not place orders, connect to a broker, manage money, or provide investment advice. Nothing shown in the app is a recommendation to buy or sell any instrument.',
      ],
    },
    {
      heading: 'Sample data is synthetic',
      body: [
        'The demo journal is generated sample data used to demonstrate the interface. It is not a track record and must not be read as a claim about performance, past or future.',
        'Figures shown on the marketing pages are computed from that same sample journal and are labelled as sample data.',
      ],
    },
    {
      heading: 'Your account',
      body: [
        'You are responsible for the accuracy of the email address on your account and for keeping your password secure. Use a password you do not reuse elsewhere.',
        'You are responsible for the trades you record and for any decision you make after reviewing them.',
      ],
    },
    {
      heading: 'Acceptable use',
      body: [
        'Do not attempt to access another account’s records, probe or bypass the database security policies, disrupt the service, or use it to store unlawful content.',
        'Accounts may be suspended if they are used to attack the service or other users.',
      ],
    },
    {
      heading: 'Availability and changes',
      body: [
        'The service is provided as-is, without warranties, and may change or be unavailable while it is being developed. There is no uptime guarantee.',
        'These terms may be updated as the product changes. Material changes will be reflected on this page with a new date.',
      ],
    },
  ],
}

const DOCUMENTS = { privacy: PRIVACY, terms: TERMS } as const

export function LegalPage({ kind }: { kind: keyof typeof DOCUMENTS }) {
  const document_ = DOCUMENTS[kind]

  useEffect(() => {
    window.document.title = `${document_.title} — EDGELOG`
  }, [document_])

  return (
    <div className="min-h-screen bg-ink-950">
      <header className="border-b border-white/[0.06]">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-5 sm:px-8">
          <Link to="/" aria-label="EDGELOG home">
            <Logo compact />
          </Link>
          <Link
            to="/"
            className="rounded-lg px-3 py-1.5 text-[12.5px] text-fog-400 transition-colors hover:text-fog-100"
          >
            Back to site
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[720px] px-5 py-14 sm:px-8 sm:py-20">
        <div className="flex items-start gap-3 rounded-xl border border-sand/25 bg-sand/[0.05] px-4 py-3.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-sand" />
          <div>
            <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-sand">
              Template copy · not legal advice
            </p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-fog-400">
              This page is a working placeholder written to match the current build. It should be
              reviewed by a qualified professional before EDGELOG is used commercially.
            </p>
          </div>
        </div>

        <p className="mt-12 font-mono text-[9px] uppercase tracking-[0.2em] text-fog-500">
          Legal · {kind}
        </p>
        <h1 className="mt-4 font-display text-[clamp(2rem,4vw,2.9rem)] font-medium leading-[1.05] tracking-[-0.04em] text-fog-100">
          {document_.title}
        </h1>
        <p className="mt-4 max-w-[62ch] text-[13.5px] leading-relaxed text-fog-300">
          {document_.intro}
        </p>
        <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-fog-600">
          Last updated 2 December 2026
        </p>

        <div className="mt-10 space-y-8">
          {document_.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-display text-[17px] tracking-[-0.02em] text-fog-100">
                {section.heading}
              </h2>
              <div className="mt-2 space-y-2.5">
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="text-[13px] leading-[1.75] text-fog-400">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-12 border-t border-white/[0.07] pt-6">
          <p className="text-[12.5px] leading-relaxed text-fog-400">
            Questions or requests:{' '}
            <a
              href={REPO}
              target="_blank"
              rel="noreferrer"
              className="text-fog-200 underline decoration-white/20 underline-offset-4 transition-colors hover:text-acid"
            >
              open an issue on the project repository
            </a>
            .
          </p>
        </div>
      </main>

      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-[720px] flex-col gap-2 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-fog-600">
            © {new Date().getFullYear()} EDGELOG
          </p>
          <div className="flex gap-5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-fog-600">
            <Link to="/privacy" className="transition-colors hover:text-fog-300">
              Privacy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-fog-300">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
