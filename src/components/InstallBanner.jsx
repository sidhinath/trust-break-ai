import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

export default function InstallBanner({ topOffsetClass = 'top-14' }) {
  const { isInstalled, promptInstall } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  if (isInstalled || dismissed) return null;

  const handleInstall = async () => {
    const res = await promptInstall();
    if (res?.manual) {
      alert(
        "To install TrustBreak AI:\n- iOS Safari: Tap Share -> Add to Home Screen\n- Android Chrome: Tap menu -> Install app / Add to Home screen"
      );
    }
  };

  return (
    <div
      className={"fixed " + topOffsetClass + " left-0 right-0 z-50 md:hidden px-3 pt-2 pointer-events-none"}
      aria-label="Install app banner"
    >
      <div
        className="pointer-events-auto mx-auto max-w-5xl rounded-2xl border shadow-lg backdrop-blur-xl px-3 py-2.5 flex items-center gap-3"
        style={{
          background: 'var(--tb-surface)',
          borderColor: 'var(--tb-border)',
        }}
      >
        <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0">
          <Download className="w-4 h-4 text-emerald-500" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight" style={{ color: 'var(--tb-text)' }}>
            Install TrustBreak AI
          </p>
          <p className="text-xs leading-tight mt-0.5" style={{ color: 'var(--tb-text-dim)' }}>
            Get faster access and offline protection on your device.
          </p>
        </div>

        <button
          type="button"
          onClick={handleInstall}
          className="shrink-0 min-h-[40px] px-3.5 rounded-lg bg-emerald-500 text-slate-950 text-sm font-bold touch-manipulation active:scale-95 transition-transform"
        >
          Install
        </button>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss install banner"
          className="shrink-0 w-10 h-10 rounded-lg flex items-center justify-center touch-manipulation active:scale-95 transition-transform"
          style={{ color: 'var(--tb-text-dim)' }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
