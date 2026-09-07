import { BarChart3, Calculator, Settings, ShoppingBag } from 'lucide-react'
import { useEffect, useState } from 'react'

import { SPLASH_LABEL, STARTUP_PROGRESS_DURATION_MS } from './startup.constants'
import type { StartupState } from './startup.types'

interface StartupScreenProps {
  state: StartupState
}

/** Solid near-black backdrop for the cold-start splash. */
const SPLASH_BACKGROUND = '#0b0b0f'
const LOGO_SRC = `${import.meta.env.BASE_URL}AurswiftLogoSky.png`

const FEATURE_TILES = [
  { key: 'sales', label: 'Sales', caption: 'Fast & Simple', Icon: Calculator },
  { key: 'stock', label: 'Stock', caption: 'Always in Sync', Icon: ShoppingBag },
  { key: 'reports', label: 'Reports', caption: 'Insights at a Glance', Icon: BarChart3 },
  { key: 'secure', label: 'Secure', caption: 'Reliable & Trusted', Icon: Settings },
] as const

function clampProgress(progress: number): number {
  return Math.min(100, Math.max(0, progress))
}

/** Progress fills over STARTUP_PROGRESS_DURATION_MS so it reaches 100% before the app loads. */
function useTimeBasedProgress(startedAt: number): number {
  const [progress, setProgress] = useState(() => {
    const elapsed = Date.now() - startedAt
    return clampProgress((elapsed / STARTUP_PROGRESS_DURATION_MS) * 100)
  })

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Date.now() - startedAt
      setProgress(clampProgress((elapsed / STARTUP_PROGRESS_DURATION_MS) * 100))
    }, 50)
    return () => clearInterval(interval)
  }, [startedAt])

  return progress
}

export function StartupScreen({ state }: StartupScreenProps) {
  const progress = useTimeBasedProgress(state.startedAt)
  const progressScale = progress / 100

  return (
    <div
      className="relative h-screen w-screen overflow-hidden select-none"
      role="status"
      aria-live="polite"
      aria-label="Epos Now startup in progress"
      data-testid="startup-screen"
      style={{ backgroundColor: SPLASH_BACKGROUND }}
    >
      {/* Top-right tagline */}
      <div className="absolute top-8 right-10 z-10 text-right leading-tight italic">
        <p className="text-sm text-white/55">Smart Sales.</p>
        <p className="text-sm text-white/80">Smoother Business.</p>
      </div>

      {/* Centre content */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center p-8">
        <div className="flex w-full max-w-2xl flex-col items-center">
          <div className="startup-logo-float mb-5 flex h-[112px] w-[112px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-3.5 shadow-[0_0_50px_rgba(255,255,255,0.1)] ring-1 ring-white/10">
            <img
              src={LOGO_SRC}
              alt="Epos Now logo"
              width={112}
              height={112}
              className="h-full w-full object-contain"
            />
          </div>

          <div className="flex items-baseline text-4xl tracking-tight">
            <span className="font-bold text-white">AurSwift</span>
            <span className="ml-1.5 font-light text-white/55">Epos</span>
          </div>
          <p className="mt-2 text-[0.7rem] font-medium tracking-[0.45em] text-white/55 uppercase">
            Point of Sale
          </p>

          <div className="mt-12 w-full max-w-md">
            <p
              className="mb-3 text-center text-base font-medium tracking-wide text-white/90"
              data-testid="startup-phase-label"
            >
              {`${SPLASH_LABEL}...`}
            </p>

            <div className="flex items-center gap-3">
              <div
                className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-white/10"
                data-testid="startup-progress-track"
              >
                <div
                  className="h-full w-full origin-left rounded-full"
                  data-testid="startup-progress-fill"
                  style={{
                    transform: `scaleX(${progressScale})`,
                    transition: 'transform 280ms ease-out',
                    background:
                      'linear-gradient(90deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.8) 55%, #ffffff 100%)',
                  }}
                />
                <div
                  className="startup-progress-sweep pointer-events-none absolute inset-0 rounded-full bg-white/15"
                  aria-hidden="true"
                />
              </div>
              <span className="text-sm font-semibold text-white/85">{Math.round(progress)}%</span>
            </div>

            <p className="mt-2 text-center text-sm text-white/55">Almost ready...</p>
          </div>

          {/* Feature tiles */}
          <div className="mt-12 flex flex-nowrap items-start justify-center gap-x-8">
            {FEATURE_TILES.map(({ key, label, caption, Icon }, index) => (
              <div
                key={key}
                className="startup-tile flex w-32 flex-col items-center text-center"
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                  <Icon className="h-7 w-7 text-white" strokeWidth={2} />
                </div>
                <p className="mt-2 text-sm font-semibold text-white">{label}</p>
                <p className="text-xs leading-tight text-white/50">{caption}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute inset-x-0 bottom-8 z-10 flex items-center justify-center gap-4 text-white/45">
        <span className="h-px w-10 bg-white/20" />
        <span className="text-xs tracking-[0.3em] uppercase">Powering Your Business</span>
        <span className="h-px w-10 bg-white/20" />
      </div>

      <style data-testid="startup-motion-styles">{`
        .startup-logo-float {
          animation: startup-logo-float 4s ease-in-out infinite alternate;
        }
        .startup-progress-sweep {
          transform: translate3d(-130%, 0, 0);
          animation: startup-progress-sweep 2.1s ease-in-out infinite;
        }
        .startup-tile {
          opacity: 0;
          animation: startup-tile-in 520ms ease-out forwards;
        }
        @keyframes startup-logo-float {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(0, -8px, 0); }
        }
        @keyframes startup-progress-sweep {
          from { transform: translate3d(-130%, 0, 0); opacity: 0.3; }
          to { transform: translate3d(130%, 0, 0); opacity: 0.55; }
        }
        @keyframes startup-tile-in {
          from { opacity: 0; transform: translate3d(0, 8px, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .startup-logo-float,
          .startup-progress-sweep,
          .startup-tile {
            animation: none !important;
          }
          .startup-tile {
            opacity: 1 !important;
          }
          [data-testid="startup-progress-fill"] {
            transition: none !important;
          }
        }
      `}</style>
    </div>
  )
}
