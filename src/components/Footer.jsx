import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { getCopy } from '../data/translations';
import LocalizedText from './LocalizedText';
import BrandMark from './BrandMark';

export default function Footer({ setActiveTab }) {
  const { resetDemoData, langMode } = useMarketplace();
  const t = getCopy(langMode);
  const [resetMessage, setResetMessage] = useState(null);

  const handleResetDemoData = () => {
    const confirmation = [t.resetConfirm, t.secondary?.resetConfirm]
      .filter(Boolean)
      .join('\n');
    if (!window.confirm(confirmation)) return;

    const didReset = resetDemoData();
    setResetMessage(didReset ? 'success' : 'error');
  };

  return (
    <footer className="mt-16 border-t border-[#E3DDD0] bg-[#13291E] text-left text-[#E6ECE7]">
      <div className="agri-footer-grid">
        <div className="footer-column footer-brand">
          <div className="flex items-center gap-2.5">
            <BrandMark light />
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-emerald-100/75">
            <LocalizedText primary={t.footerDesc} secondary={t.secondary?.footerDesc} />
          </p>
        </div>

        <div className="footer-column footer-platform">
          <h4 className="min-h-5 text-xs font-bold uppercase leading-5 tracking-wider text-emerald-300">
            <LocalizedText primary={t.platformViews} secondary={t.secondary?.platformViews} />
          </h4>
          <ul className="mt-4 space-y-3 text-left text-sm leading-5 text-emerald-100/80">
            <li>
              <button
                onClick={() => setActiveTab('marketplace')}
                className="block text-left hover:text-white hover:underline"
              >
                <LocalizedText primary={t.footerCatalog} secondary={t.secondary?.footerCatalog} />
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('map')}
                className="block text-left hover:text-white hover:underline"
              >
                <LocalizedText primary={t.footerDistricts} secondary={t.secondary?.footerDistricts} />
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('farmer-portal')}
                className="block text-left hover:text-white hover:underline"
              >
                <LocalizedText primary={t.footerFarmerPortal} secondary={t.secondary?.footerFarmerPortal} />
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('price-discovery')}
                className="block text-left hover:text-white hover:underline"
              >
                <LocalizedText primary={t.footerPrices} secondary={t.secondary?.footerPrices} />
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('bulk-portal')}
                className="block text-left hover:text-white hover:underline"
              >
                <LocalizedText primary={t.footerBulk} secondary={t.secondary?.footerBulk} />
              </button>
            </li>
          </ul>
        </div>

        <div className="footer-column footer-technology">
          <h4 className="min-h-5 text-xs font-bold uppercase leading-5 tracking-wider text-emerald-300">
            <LocalizedText primary={t.techHeading} secondary={t.secondary?.techHeading} />
          </h4>
          <p className="mt-4 text-xs leading-relaxed text-emerald-100/70">
            <LocalizedText primary={t.techDesc} secondary={t.secondary?.techDesc} />
          </p>
          <button
            onClick={handleResetDemoData}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-left text-xs font-bold text-white transition hover:bg-white/15"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <LocalizedText primary={t.resetDemo} secondary={t.secondary?.resetDemo} />
          </button>
          {resetMessage && (
            <p
              role="status"
              className={`mt-2 text-xs ${resetMessage === 'success' ? 'text-emerald-200' : 'text-amber-200'}`}
            >
              <LocalizedText
                primary={resetMessage === 'success' ? t.resetSuccess : t.resetFailure}
                secondary={resetMessage === 'success' ? t.secondary?.resetSuccess : t.secondary?.resetFailure}
              />
            </p>
          )}
          <a
            href="/image-credits.html"
            className="mt-3 block text-xs text-emerald-100/70 hover:text-white hover:underline"
          >
            <LocalizedText primary={t.imageCredits} secondary={t.secondary?.imageCredits} />
          </a>
        </div>
      </div>
    </footer>
  );
}
