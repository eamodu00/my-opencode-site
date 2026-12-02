import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '../../app/AuthProvider'
import { Logo } from '../../components/ui/Logo'
import { buttonClasses } from '../../components/ui/Button'
import { cn } from '../../lib/utils'

const SECTIONS = [
  { href: '#product', label: 'Product' },
  { href: '#analytics', label: 'Analytics' },
  { href: '#how-it-works', label: 'How it works' },
]

export function LandingNav() {
  const { user } = useAuth()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setScrolled(window.scrollY > 12)
    }
    const handleScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300',
        scrolled
          ? 'border-b border-white/[0.07] bg-ink-950/85 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-6 px-5 sm:px-8">
        <Link to="/" aria-label="EDGELOG home" className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Sections" className="hidden items-center gap-0.5 lg:flex">
          {SECTIONS.map((section) => (
            <a
              key={section.href}
              href={section.href}
              className="group relative rounded-lg px-3 py-2 text-[12.5px] text-fog-300 transition-colors duration-200 hover:text-fog-100"
            >
              {section.label}
              <span className="absolute inset-x-3 bottom-0.5 h-px origin-left scale-x-0 bg-acid/60 transition-transform duration-300 ease-out group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
          {user ? (
            <>
              <Link
                to="/demo"
                className="hidden rounded-lg px-3 py-2 text-[12.5px] text-fog-300 transition-colors hover:text-fog-100 sm:block"
              >
                Demo
              </Link>
              <Link
                to="/journal"
                className={buttonClasses({ variant: 'primary', size: 'sm' })}
              >
                My journal
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-2.5 py-2 text-[12.5px] text-fog-300 transition-colors hover:text-fog-100 sm:px-3"
              >
                Log in
              </Link>
              <Link
                to="/demo"
                className={cn(
                  buttonClasses({ variant: 'secondary', size: 'sm' }),
                  'hidden sm:inline-flex',
                )}
              >
                Explore demo
              </Link>
              <Link
                to="/signup"
                className={buttonClasses({ variant: 'primary', size: 'sm' })}
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
