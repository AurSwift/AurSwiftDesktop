import { AuthUserSelection } from '../components'

/**
 * Full-screen auth page with dark back-office background.
 * Renders the split-panel login UI edge-to-edge.
 */
export default function AuthPage() {
  return (
    <div
      data-testid="auth-page"
      className="relative flex h-screen w-screen select-none overflow-hidden bg-background text-foreground"
      style={{
        fontFamily: "'Inter', 'Outfit', system-ui, sans-serif",
      }}
    >
      <div
        className="fixed inset-0 z-0"
        style={{
          background: [
            'radial-gradient(ellipse 85% 70% at 16% 10%, rgba(243,183,59,0.08) 0%, transparent 58%)',
            'linear-gradient(135deg, #0b0f15 0%, #0d1117 48%, #10141c 100%)',
          ].join(', '),
        }}
      />

      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: [
            'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px)',
            'linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
          ].join(', '),
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 100%)',
        }}
      />

      <div className="relative z-10 h-full w-full">
        <AuthUserSelection />
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%      { transform: translateX(-6px); }
          40%      { transform: translateX(6px); }
          60%      { transform: translateX(-4px); }
          80%      { transform: translateX(4px); }
        }
      `}</style>
    </div>
  )
}
