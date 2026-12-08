import {
  Building2,
  ClipboardList,
  Languages,
  LogIn,
  Menu,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { getCopy } from '../data/translations';
import LocalizedText from './LocalizedText';
import BrandMark from './BrandMark';

export default function Navbar({
  activeTab,
  setActiveTab,
  onOpenCart,
  onOpenAccount,
  onOpenOrders,
}) {
  const {
    user,
    buyerMode,
    setBuyerMode,
    cartDetails,
    orders,
    langMode,
    setLangMode,
  } = useMarketplace();
  const t = getCopy(langMode);
  const isTamil = langMode === 'ta';
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isMenuOpen]);

  const navItems = [
    { id: 'marketplace', key: 'navMarketplace', label: t.navMarketplace },
    { id: 'map', key: 'navMap', label: t.navMap },
    { id: 'price-discovery', key: 'navPriceDiscovery', label: t.navPriceDiscovery },
    { id: 'bulk-portal', key: 'navBulkPortal', label: t.navBulkPortal },
    { id: 'farmer-portal', key: 'navFarmerPortal', label: t.navFarmerPortal },
  ];

  const renderNavigationItems = (compact = false) =>
    navItems.map((item) => {
      const active = activeTab === item.id;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            setActiveTab(item.id);
            setIsMenuOpen(false);
          }}
          aria-current={active ? 'page' : undefined}
          className={`flex ${
            compact ? 'w-full justify-start px-3.5 py-3 text-sm' : 'items-center justify-center px-2.5 py-2 text-[13px] 2xl:px-3'
          } items-center gap-2 whitespace-nowrap rounded-lg font-semibold leading-tight transition ${
            active
              ? 'bg-[#174D35] text-white shadow-sm'
              : 'text-[#425247] hover:text-[#174D35]'
          }`}
        >
          <LocalizedText
            primary={item.label}
            secondary={t.secondary?.[item.key]}
            secondaryClassName="block text-[10px] font-medium leading-tight opacity-80"
          />
        </button>
      );
    });

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3DDD0] bg-[#FAF8F4]/95 backdrop-blur-md">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 lg:px-8 xl:grid-cols-[auto_minmax(0,1fr)_auto]">
        {/* Brand */}
        <button
          onClick={() => setActiveTab('marketplace')}
          className="flex min-w-0 items-center gap-2.5 text-left transition hover:opacity-85"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <BrandMark className="text-base sm:text-lg" />
              <span className="hidden rounded-full bg-[#E3EFE7] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1F4E37] 2xl:inline-block">
                <LocalizedText primary={t.stateName} secondary={t.secondary?.stateName} secondaryClassName="block text-[8px] font-medium leading-tight opacity-80" />
              </span>
            </div>
            <p className="hidden text-[11px] font-medium text-[#5B685E] 2xl:block">
              <LocalizedText primary={t.brandSubtitle} secondary={t.secondary?.brandSubtitle} />
            </p>
          </div>
        </button>

        <nav aria-label={t.mainNavigation} className="hidden min-w-0 items-center justify-center gap-1 xl:flex">
          {renderNavigationItems()}
        </nav>

        {/* Right Controls */}
        <div className="flex min-w-0 items-center justify-end gap-1 sm:gap-1.5 2xl:gap-2">
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-primary-navigation"
            aria-label={isMenuOpen ? t.closeMenu : t.openMenu}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#174D35] transition hover:bg-[#E8F2EB] sm:h-9 sm:w-9 xl:hidden"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* Bilingual தமிழ் + EN Toggle */}
          <button
            onClick={() =>
              setLangMode(
                langMode === 'ta-en' ? 'en' : langMode === 'en' ? 'ta' : 'ta-en'
              )
            }
            className={`flex h-8 items-center gap-1 rounded-full border px-1.5 text-[11px] font-bold transition sm:h-9 sm:px-2.5 ${
              langMode === 'ta-en'
                ? 'border-[#174D35]/40 bg-[#E8F2EB] text-[#174D35]'
                : 'border-[#E3DDD0] bg-white text-[#425247]'
            }`}
            title={t.language}
            aria-label={`${t.language}: ${langMode}`}
          >
            <Languages className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {langMode === 'ta-en' ? 'தமிழ்+EN' : isTamil ? 'தமிழ்' : 'EN'}
            </span>
          </button>

          {/* Consumer vs Business Mode Toggle */}
          <div className="hidden items-center rounded-full border border-[#E3DDD0] bg-[#F3EFE6] p-0.5 2xl:flex" title={t.buyerModeHint}>
            <button
              onClick={() => setBuyerMode('consumer')}
              className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                buyerMode === 'consumer'
                  ? 'bg-white text-[#14281D] shadow-xs'
                  : 'text-[#5B685E] hover:text-[#14281D]'
              }`}
            >
              <User className="h-3 w-3" />
              <LocalizedText
                primary={t.modeConsumer}
                secondary={t.secondary?.modeConsumer}
                secondaryClassName="block text-[9px] font-medium leading-tight opacity-80"
              />
            </button>
            <button
              onClick={() => setBuyerMode('business')}
              className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                buyerMode === 'business'
                  ? 'bg-[#174D35] text-white shadow-xs'
                  : 'text-[#5B685E] hover:text-[#14281D]'
              }`}
            >
              <Building2 className="h-3 w-3" />
              <LocalizedText
                primary={t.modeBusiness}
                secondary={t.secondary?.modeBusiness}
                secondaryClassName="block text-[9px] font-medium leading-tight opacity-80"
              />
            </button>
          </div>

          {/* Orders Button */}
          <button
            onClick={onOpenOrders}
            className="relative flex h-8 items-center gap-1 rounded-full border border-[#E3DDD0] bg-white px-1.5 text-xs font-semibold text-[#2E3D33] transition hover:border-[#174D35]/40 hover:bg-[#F5F2EB] sm:h-9 sm:gap-1.5 sm:px-2.5 2xl:px-3"
            title={t.orderHistory}
            aria-label={t.orderHistory}
          >
            <ClipboardList className="h-4 w-4 text-[#1F4E37]" />
            <span className="hidden sm:inline">
              <LocalizedText primary={t.orders} secondary={t.secondary?.orders} secondaryClassName="block text-[9px] font-medium leading-tight opacity-80" />
            </span>
            {orders.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D96B27] px-1 text-[10px] font-bold text-white">
                {orders.length}
              </span>
            )}
          </button>

          {/* Auth Account Pill */}
          <button
            onClick={onOpenAccount}
            title={user ? t.navConsumerHub : t.signIn}
            aria-label={user ? t.navConsumerHub : t.signIn}
            className="flex h-8 items-center gap-1 rounded-full border border-[#E3DDD0] bg-white px-1.5 text-xs font-semibold text-[#14281D] transition hover:border-[#174D35]/40 hover:bg-[#F5F2EB] sm:h-9 sm:gap-1.5 sm:px-2 2xl:gap-2 2xl:px-2.5"
          >
            {user ? (
              <>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E3EFE7] text-[11px] font-bold text-[#174D35]">
                  {user.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="hidden max-w-24 truncate sm:inline">
                  {user.name}
                </span>
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4 text-[#174D35]" />
                <span className="hidden sm:inline">
                  <LocalizedText primary={t.signIn} secondary={t.secondary?.signIn} secondaryClassName="block text-[9px] font-medium leading-tight opacity-80" />
                </span>
              </>
            )}
          </button>

          {/* Cart Button */}
          <button
            onClick={onOpenCart}
            title={t.cart}
            aria-label={`${t.cart}: ${cartDetails.totalItems}`}
            className="flex h-8 shrink-0 items-center gap-1 rounded-full bg-[#174D35] px-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#103726] sm:h-9 sm:gap-1.5 sm:px-2.5 2xl:gap-2 2xl:px-3.5"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="font-mono text-xs font-bold">
              {cartDetails.totalItems}
            </span>
            <span className="hidden border-l border-white/25 pl-2 font-mono text-xs sm:inline">
              ₹{cartDetails.subtotal.toLocaleString('en-IN')}
            </span>
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div
          id="mobile-primary-navigation"
          className={`${isMenuOpen ? 'block' : 'hidden'} border-t border-[#EAE4D8] bg-[#FAF8F4] px-3 py-3 shadow-md xl:hidden sm:px-6`}
        >
          <nav aria-label={t.mainNavigation} className="grid gap-1">
            {renderNavigationItems(true)}
          </nav>
          <div className="mt-3 border-t border-[#E3DDD0] pt-3">
            <p className="mb-2 text-xs font-semibold text-[#5B685E]">{t.buyerModeHint}</p>
            <div className="flex shrink-0 items-center rounded-full border border-[#D7D0C3] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setBuyerMode('consumer')}
                aria-pressed={buyerMode === 'consumer'}
                className={`rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                  buyerMode === 'consumer' ? 'bg-[#E8F2EB] text-[#174D35]' : 'text-[#5B685E]'
                }`}
              >
                <LocalizedText primary={t.modeConsumer} secondary={t.secondary?.modeConsumer} />
              </button>
              <button
                type="button"
                onClick={() => setBuyerMode('business')}
                aria-pressed={buyerMode === 'business'}
                className={`rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                  buyerMode === 'business' ? 'bg-[#174D35] text-white' : 'text-[#5B685E]'
                }`}
              >
                <LocalizedText primary={t.modeBusiness} secondary={t.secondary?.modeBusiness} />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="hidden justify-center border-t border-[#EAE4D8] bg-[#FAF8F4] py-2 xl:flex 2xl:hidden">
        <div className="flex items-center rounded-full border border-[#D7D0C3] bg-white p-0.5">
          <button
            type="button"
            onClick={() => setBuyerMode('consumer')}
            aria-pressed={buyerMode === 'consumer'}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              buyerMode === 'consumer' ? 'bg-[#E8F2EB] text-[#174D35]' : 'text-[#5B685E]'
            }`}
          >
            <LocalizedText primary={t.modeConsumer} secondary={t.secondary?.modeConsumer} />
          </button>
          <button
            type="button"
            onClick={() => setBuyerMode('business')}
            aria-pressed={buyerMode === 'business'}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              buyerMode === 'business' ? 'bg-[#174D35] text-white' : 'text-[#5B685E]'
            }`}
          >
            <LocalizedText primary={t.modeBusiness} secondary={t.secondary?.modeBusiness} />
          </button>
        </div>
      </div>
    </header>
  );
}
