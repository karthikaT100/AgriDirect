import { AlertCircle } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { getCopy, getLocalizedProductText } from '../data/translations';
import LocalizedText from './LocalizedText';

export default function LivePriceTicker() {
  const { listings, langMode } = useMarketplace();
  const t = getCopy(langMode);
  const tickerItems = listings.slice(0, 8);

  return (
    <div className="overflow-x-hidden border-b border-[#253B2E] bg-[#13291E] text-[#F5EFE6]">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex shrink-0 items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1">
          <AlertCircle className="h-3.5 w-3.5 text-amber-300" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-100">
            <LocalizedText primary={t.tickerLabel} secondary={t.secondary?.tickerLabel} />
          </span>
        </div>
        <div className="relative min-w-0 flex-1 overflow-hidden" aria-label={t.tickerLabel}>
          {tickerItems.length ? (
            <div className="animate-marquee flex w-max items-center gap-6">
              {[...tickerItems, ...tickerItems].map((item, index) => (
                <div
                  key={`${item.id}-${index}`}
                  aria-hidden={index >= tickerItems.length}
                  className="flex shrink-0 items-center gap-2 text-xs"
                >
                  <span className="font-semibold text-white/90">
                    <LocalizedText
                      primary={getLocalizedProductText(item, langMode).name}
                      secondary={getLocalizedProductText(item, langMode).secondaryName}
                      secondaryClassName="block text-[9px] leading-tight opacity-80"
                    />
                  </span>
                  <span className="font-mono font-bold text-emerald-300">
                    ₹{item.retailPrice}/{item.unit}
                  </span>
                  <span className="text-white/35">•</span>
                </div>
              ))}
            </div>
          ) : (
            <span className="text-xs text-white/70">{t.noPrices}</span>
          )}
        </div>
      </div>
    </div>
  );
}
