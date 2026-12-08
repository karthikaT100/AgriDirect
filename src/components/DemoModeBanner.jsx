import { Database, Info } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { getCopy } from '../data/translations';
import LocalizedText from './LocalizedText';

export default function DemoModeBanner() {
  const { connectionStatus, langMode } = useMarketplace();
  const t = getCopy(langMode);

  const isReachable = connectionStatus.connected;

  return (
    <div
      className={`border-b px-4 py-1.5 text-[11px] font-semibold ${
        'border-amber-700/30 bg-[#13291E] text-[#F5EFE6]'
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-2 w-2 rounded-full bg-amber-400"
          />
          <span className="font-mono tracking-wide">
            <LocalizedText primary={t.demoBadge} secondary={t.secondary?.demoBadge} />
          </span>
        </div>

        <div className="flex items-center gap-2 text-emerald-100/80">
          {isReachable ? (
            <span className="inline-flex items-center gap-1">
              <Database className="h-3 w-3 text-emerald-300" />
              <LocalizedText primary={t.backendReady} secondary={t.secondary?.backendReady} />
            </span>
          ) : connectionStatus.checked ? (
            <span className="inline-flex items-center gap-1">
              <Info className="h-3 w-3 text-amber-300" />
              <LocalizedText primary={t.backendUnavailable} secondary={t.secondary?.backendUnavailable} />
            </span>
          ) : (
            <span className="inline-flex items-center gap-1">
              <Database className="h-3 w-3 text-amber-300" />
              <LocalizedText primary={t.backendChecking} secondary={t.secondary?.backendChecking} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
