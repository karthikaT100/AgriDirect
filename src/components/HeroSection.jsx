import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { getCopy } from '../data/translations';
import LocalizedText from './LocalizedText';

export default function HeroSection({ onExploreCatalog, onExploreMap, onOpenPortal }) {
  const { langMode } = useMarketplace();
  const t = getCopy(langMode);

  return (
    <section className="relative overflow-hidden border-b border-[#E3DDD0] bg-gradient-to-b from-[#F5EFE4] to-[#FAF8F4]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C8D8CC] bg-[#E8F2EB] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#174D35]">
            <Sparkles className="h-3.5 w-3.5" />
            <LocalizedText primary={t.heroEyebrow} secondary={t.secondary?.heroEyebrow} />
          </div>

          <h1 className="mt-5 max-w-[640px] break-words font-sans text-4xl font-extrabold leading-[1.12] tracking-[-0.035em] text-[#14281D] sm:text-5xl lg:text-[3.35rem]">
            <LocalizedText primary={t.heroTitlePrefix} secondary={t.secondary?.heroTitlePrefix} />{' '}
            <span className="text-[#174D35]">
              <LocalizedText primary={t.heroTitleHighlight} secondary={t.secondary?.heroTitleHighlight} />
            </span>{' '}
            <LocalizedText primary={t.heroTitleSuffix} secondary={t.secondary?.heroTitleSuffix} />
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#46564B] sm:text-lg">
            <LocalizedText primary={t.heroDesc} secondary={t.secondary?.heroDesc} />
          </p>

          {/* Key Feature Pillars */}
          <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {['heroPointOne', 'heroPointTwo', 'heroPointThree', 'heroPointFour'].map((key) => (
              <div
                key={key}
                className="flex items-center gap-2 text-sm font-medium text-[#2A3A30]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1F4E37]" />
                <LocalizedText primary={t[key]} secondary={t.secondary?.[key]} />
              </div>
            ))}
          </div>

          {/* Primary Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={onExploreCatalog}
              className="inline-flex items-center gap-2 rounded-full bg-[#174D35] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#174D35]/20 transition hover:-translate-y-0.5 hover:bg-[#103726]"
            >
              <LocalizedText primary={t.ctaBrowse} secondary={t.secondary?.ctaBrowse} />
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={onExploreMap}
              className="inline-flex items-center gap-2 rounded-full border border-[#D4CCB9] bg-white px-5 py-3.5 text-sm font-bold text-[#14281D] transition hover:border-[#1F4E37] hover:bg-[#F3EFE6]"
            >
              <MapPin className="h-4 w-4 text-[#D96B27]" />
              <LocalizedText primary={t.ctaMap} secondary={t.secondary?.ctaMap} />
            </button>

            <button
              onClick={onOpenPortal}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-[#1F4E37] underline-offset-4 hover:underline"
            >
              <LocalizedText primary={t.ctaFarmerPortal} secondary={t.secondary?.ctaFarmerPortal} /> →
            </button>
          </div>
        </div>

        {/* Right Visual Card */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-3xl border border-[#DFD8C8] bg-white shadow-2xl shadow-[#14281D]/15">
            <img
              src="/images/agridirect-hero.png"
              alt="Farmers delivering fresh produce directly to consumers"
              className="h-[340px] w-full object-cover object-center sm:h-[420px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
