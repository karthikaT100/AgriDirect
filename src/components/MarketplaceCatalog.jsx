import {
  Check,
  Clock,
  Filter,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  CATEGORIES,
  CATEGORY_LABELS_TA,
  REGIONS,
  TN_DISTRICTS,
} from '../data/mockMarketplace';
import { getCopy, getLocalizedFarmerName, getLocalizedHarvestDate, getLocalizedProductText } from '../data/translations';
import LocalizedText from './LocalizedText';

export default function MarketplaceCatalog({
  selectedRegion,
  setSelectedRegion,
  onSelectProduct,
  onSelectFarmer,
  onJumpToMap,
}) {
  const {
    listings,
    farmerById,
    buyerMode,
    cartDetails,
    addToCart,
    updateCartQty,
    getUnitPrice,
    langMode,
  } = useMarketplace();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Harvests');
  const [sortBy, setSortBy] = useState('savings');
  const [selectedDistrict, setSelectedDistrict] = useState('All Districts');
  const [availability, setAvailability] = useState('all');
  const [addedFeedback, setAddedFeedback] = useState(null);
  const t = getCopy(langMode);
  const searchPlaceholder = t.secondary?.searchPlaceholder
    ? `${t.searchPlaceholder} · ${t.secondary.searchPlaceholder}`
    : t.searchPlaceholder;

  const cartQtyMap = useMemo(() => {
    const map = {};
    cartDetails.items.forEach((item) => {
      map[item.product.id] = item.qty;
    });
    return map;
  }, [cartDetails.items]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = listings.filter((item) => {
      const farmer = farmerById[item.farmerId];
      if (selectedCategory !== 'All Harvests' && item.category !== selectedCategory) {
        return false;
      }
      if (selectedRegion !== 'all' && farmer?.regionId !== selectedRegion) {
        return false;
      }
      const district = item.originDistrict || farmer?.district;
      if (selectedDistrict !== 'All Districts' && district !== selectedDistrict) {
        return false;
      }
      if (availability === 'in-stock' && item.stock <= 0) return false;
      if (availability === 'low-stock' && (item.stock <= 0 || item.stock > 50)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.taName?.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.taDescription?.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(q)) ||
        farmer?.name.toLowerCase().includes(q) ||
        farmer?.regionName.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') {
        return getUnitPrice(a, 1) - getUnitPrice(b, 1);
      }
      if (sortBy === 'price-desc') {
        return getUnitPrice(b, 1) - getUnitPrice(a, 1);
      }
      if (sortBy === 'newest') {
        return new Date(b.harvestDate || 0) - new Date(a.harvestDate || 0);
      }
      // Default: highest % savings
      const savA = (a.marketPrice - a.retailPrice) / Math.max(1, a.marketPrice);
      const savB = (b.marketPrice - b.retailPrice) / Math.max(1, b.marketPrice);
      return savB - savA;
    });
  }, [listings, farmerById, selectedCategory, selectedRegion, selectedDistrict, availability, searchQuery, sortBy, buyerMode]);

  const handleAdd = (productId) => {
    const product = listings.find((item) => item.id === productId);
    if (product && addToCart(productId, product.minOrderQty || 1)) {
      setAddedFeedback(productId);
      setTimeout(() => setAddedFeedback(null), 1100);
    }
  };

  return (
    <section id="catalog-section" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header + Search + Sort Bar */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1F4E37]">
            <Sparkles className="h-3.5 w-3.5" />
            <LocalizedText primary={t.catalogEyebrow} secondary={t.secondary?.catalogEyebrow} />
          </div>
          <h2 className="mt-1 font-serif text-3xl text-[#14281D] sm:text-4xl">
            <LocalizedText primary={t.catalogTitle} secondary={t.secondary?.catalogTitle} />
          </h2>
          <p className="mt-1 text-sm text-[#56665B]">
            <LocalizedText primary={t.catalogDesc} secondary={t.secondary?.catalogDesc} />
            {' · '}
            <span className="font-semibold text-[#14281D]">
              <LocalizedText
                primary={buyerMode === 'business' ? t.modeBusiness : t.modeConsumer}
                secondary={buyerMode === 'business'
                  ? t.secondary?.modeBusiness
                  : t.secondary?.modeConsumer}
              />
            </span>{' '}
          </p>
        </div>

        {/* Search + Region + Sort Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative flex-1 sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6A786E]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full rounded-full border border-[#D7D0C3] bg-white py-2.5 pr-9 pl-10 text-sm text-[#14281D] placeholder:text-[#869289] focus:border-[#1F4E37] focus:outline-none focus:ring-2 focus:ring-[#1F4E37]/15"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#6A786E] hover:text-[#14281D]"
                aria-label={t.clearSearch}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            aria-label={t.allRegions}
            className="rounded-full border border-[#D7D0C3] bg-white px-4 py-2.5 text-sm font-medium text-[#14281D] focus:border-[#1F4E37] focus:outline-none"
          >
            {REGIONS.map((r) => (
              <option key={r.id} value={r.id}>
                {langMode === 'ta'
                  ? r.ta
                  : langMode === 'ta-en'
                  ? `${r.name} · ${r.ta}`
                  : r.name}
              </option>
            ))}
          </select>

          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            aria-label={t.allDistricts}
            className="rounded-full border border-[#D7D0C3] bg-white px-4 py-2.5 text-sm font-medium text-[#14281D] focus:border-[#1F4E37] focus:outline-none"
          >
            {TN_DISTRICTS.map((district) => (
              <option key={district} value={district}>
                {langMode === 'ta'
                  ? t.districtLabels[district] || district
                  : langMode === 'ta-en' && district !== 'All Districts'
                  ? `${district} · ${t.secondary.districtLabels[district] || district}`
                  : langMode === 'ta-en'
                  ? `${t.allDistricts} · ${t.secondary.allDistricts}`
                  : district}
              </option>
            ))}
          </select>

          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            aria-label={t.allAvailability}
            className="rounded-full border border-[#D7D0C3] bg-white px-4 py-2.5 text-sm font-medium text-[#14281D] focus:border-[#1F4E37] focus:outline-none"
          >
            <option value="all">{langMode === 'ta-en' ? `${t.allAvailability} · ${t.secondary.allAvailability}` : t.allAvailability}</option>
            <option value="in-stock">{langMode === 'ta-en' ? `${t.inStockOnly} · ${t.secondary.inStockOnly}` : t.inStockOnly}</option>
            <option value="low-stock">{langMode === 'ta-en' ? `${t.lowStock} · ${t.secondary.lowStock}` : t.lowStock}</option>
          </select>

          <div className="flex w-full min-w-0 items-center gap-1.5 rounded-full border border-[#D7D0C3] bg-white px-3.5 py-2.5 sm:w-auto">
            <Filter className="h-3.5 w-3.5 text-[#5B685E]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm font-medium text-[#14281D] focus:outline-none"
            >
              <option value="savings">{langMode === 'ta-en' ? `${t.sortSavings} · ${t.secondary.sortSavings}` : t.sortSavings}</option>
              <option value="price-asc">{langMode === 'ta-en' ? `${t.sortPriceAsc} · ${t.secondary.sortPriceAsc}` : t.sortPriceAsc}</option>
              <option value="price-desc">{langMode === 'ta-en' ? `${t.sortPriceDesc} · ${t.secondary.sortPriceDesc}` : t.sortPriceDesc}</option>
              <option value="newest">{langMode === 'ta-en' ? `${t.sortRecent} · ${t.secondary.sortRecent}` : t.sortRecent}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Dynamic Category Pills */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-2 text-xs font-bold tracking-wide transition ${
                active
                  ? 'bg-[#1F4E37] text-white shadow-sm'
                  : 'border border-[#DDD6C8] bg-white text-[#425247] hover:border-[#1F4E37]/40 hover:bg-[#F3EFE6]'
              }`}
            >
              <LocalizedText
                primary={langMode === 'ta' ? CATEGORY_LABELS_TA[category] : t.categoryLabels[category]}
                secondary={langMode === 'ta-en' ? CATEGORY_LABELS_TA[category] : null}
                secondaryClassName="block text-[9px] font-medium leading-tight opacity-80"
              />
            </button>
          );
        })}

        {(selectedRegion !== 'all' || selectedDistrict !== 'All Districts' || availability !== 'all' || selectedCategory !== 'All Harvests' || searchQuery) && (
          <button
            onClick={() => {
              setSelectedCategory('All Harvests');
              setSelectedRegion('all');
              setSelectedDistrict('All Districts');
              setAvailability('all');
              setSearchQuery('');
            }}
            className="ml-auto text-xs font-bold text-[#D96B27] hover:underline"
          >
            <LocalizedText primary={t.resetFilters} secondary={t.secondary?.resetFilters} />
          </button>
        )}
      </div>

      {/* Produce Grid */}
      {filteredListings.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-[#D4CCB9] bg-white/70 p-12 text-center">
          <p className="font-serif text-2xl text-[#14281D]">
            <LocalizedText primary={t.emptyCatalogTitle} secondary={t.secondary?.emptyCatalogTitle} />
          </p>
          <p className="mt-2 text-sm text-[#5B685E]">
            <LocalizedText primary={t.emptyCatalogDesc} secondary={t.secondary?.emptyCatalogDesc} />
          </p>
          <button
            onClick={() => {
              setSelectedCategory('All Harvests');
              setSelectedRegion('all');
              setSelectedDistrict('All Districts');
              setAvailability('all');
              setSearchQuery('');
            }}
            className="mt-5 rounded-full bg-[#1F4E37] px-5 py-2.5 text-sm font-bold text-white"
          >
            <LocalizedText primary={t.ctaBrowse} secondary={t.secondary?.ctaBrowse} />
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredListings.map((product) => {
            const farmer = farmerById[product.farmerId];
            const inCartQty = cartQtyMap[product.id] || 0;
            const productText = getLocalizedProductText(product, langMode);
            const harvestDate = getLocalizedHarvestDate(product, langMode);
            const farmerName = farmer ? getLocalizedFarmerName(farmer, langMode) : null;
            const activePrice = getUnitPrice(product, Math.max(1, inCartQty));
            const savingsPct = Math.round(
              ((product.marketPrice - activePrice) / Math.max(1, product.marketPrice)) * 100
            );

            return (
              <article
                key={product.id}
                className="group flex min-h-full flex-col overflow-hidden rounded-2xl border border-[#E2DDD0] bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-[#36A66A]/45 hover:shadow-lg hover:shadow-[#14281D]/5"
              >
                {/* Product Media */}
                <div className="relative h-52 overflow-hidden bg-[#EFECE3]">
                  <img
                    src={product.image}
                    alt={productText.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-bold text-[#14281D] backdrop-blur-sm">
                      <Clock className="h-3 w-3 text-[#1F4E37]" />
                      <LocalizedText primary={harvestDate.primary} secondary={harvestDate.secondary} secondaryClassName="block text-[9px] font-medium leading-tight opacity-80" />
                    </span>
                    <span className="inline-flex min-h-7 items-center rounded-full border border-[#36A66A]/20 bg-[#E8F2EB]/95 px-2.5 py-1 font-mono text-[11px] font-bold text-[#174D35] shadow-xs backdrop-blur-sm">
                      {savingsPct}% <LocalizedText primary={t.belowReference} secondary={t.secondary?.belowReference} secondaryClassName="block text-[9px] font-medium leading-tight opacity-80" />
                    </span>
                  </div>

                  {/* Bottom Tags */}
                  <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
                    {product.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#13291E]/75 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-100 backdrop-blur-sm"
                      >
                        <LocalizedText
                          primary={t.districtLabels[tag] || t.tagLabels[tag] || tag}
                          secondary={t.secondary?.districtLabels[tag] || t.secondary?.tagLabels[tag]}
                          secondaryClassName="block text-[8px] font-medium leading-tight opacity-80"
                        />
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#1F4E37]">
                        <LocalizedText
                          primary={langMode === 'ta'
                            ? CATEGORY_LABELS_TA[product.category] || product.category
                            : t.categoryLabels[product.category] || product.category}
                          secondary={langMode === 'ta-en' ? CATEGORY_LABELS_TA[product.category] : null}
                          secondaryClassName="block text-[9px] font-medium leading-tight opacity-80"
                        />
                      </span>
                      <h3 className="mt-0.5 break-words text-lg font-bold leading-snug text-[#14281D]">
                        <LocalizedText primary={productText.name} secondary={productText.secondaryName} />
                      </h3>
                    </div>
                    <span className="shrink-0 self-start rounded-lg bg-[#F4F1E8] px-2 py-1 font-mono text-xs font-semibold text-[#3C4B41]">
                      {product.unit}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#58675D]">
                    <LocalizedText primary={productText.description} secondary={productText.secondaryDescription} />
                  </p>

                  {/* Farmer Origin Geo-Location Cue */}
                  {farmer && (
                    <div className="mt-3.5 flex items-center justify-between gap-2 rounded-2xl border border-[#EAE4D7] bg-[#FAF8F4] px-3 py-2">
                      <button
                        onClick={() => onSelectFarmer(farmer)}
                        className="flex min-w-0 items-center gap-2 text-left hover:underline"
                      >
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                          style={{ backgroundColor: farmer.accentColor }}
                        >
                          {farmer.avatarInitials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#14281D]">
                            <LocalizedText
                              primary={farmerName.name}
                              secondary={farmerName.secondaryName}
                            />
                          </p>
                          <p className="truncate text-[11px] text-[#5B685E]">
                            <LocalizedText
                              primary={`${t.districtLabels[farmer.district] || farmer.district} · ${t.stateName}`}
                              secondary={langMode === 'ta-en'
                                ? `${t.secondary.districtLabels[farmer.district] || farmer.district} · ${t.secondary.stateName}`
                                : null}
                            />
                          </p>
                        </div>
                      </button>

                      <button
                        onClick={() => onJumpToMap(farmer)}
                        className="flex shrink-0 items-center gap-1 rounded-full bg-[#E6F0E9] px-2.5 py-1 text-[10px] font-bold text-[#1F4E37] transition hover:bg-[#1F4E37] hover:text-white"
                        title={`${t.mapViewProfile}: ${farmer.district}`}
                      >
                        <MapPin className="h-3 w-3" />
                        <LocalizedText primary={t.locate} secondary={t.secondary?.locate} />
                      </button>
                    </div>
                  )}

                  {/* Pricing & Cart Action */}
                  <div className="mt-auto pt-4">
                    <div className="flex items-end justify-between border-t border-[#EFEAE0] pt-3.5">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-2xl font-extrabold text-[#14281D]">
                            ₹{activePrice}
                          </span>
                          <span className="font-mono text-xs text-[#8A948D] line-through">
                            ₹{product.marketPrice}
                          </span>
                        </div>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#5B685E]">
                          <Tag className="h-3 w-3 text-[#D96B27]" />
                          <LocalizedText primary={t.bulkRate} secondary={t.secondary?.bulkRate} /> ({product.bulkMinQty}+):{' '}
                          <span className="font-mono font-bold text-[#1F4E37]">
                            ₹{product.bulkPrice}
                          </span>
                        </p>
                      </div>

                      <div className="text-right">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                            product.stock > 20
                              ? 'bg-[#E8F2EB] text-[#1F4E37]'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {product.stock} <LocalizedText primary={t.stockLeft} secondary={t.secondary?.stockLeft} />
                        </span>
                      </div>
                    </div>

                    {/* Add to Cart / Quantity Stepper */}
                    <div className="mt-3">
                      {inCartQty > 0 ? (
                        <div className="flex items-center justify-between rounded-full border border-[#1F4E37] bg-[#F2F8F4] p-1">
                          <button
                            onClick={() => updateCartQty(product.id, inCartQty - 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#14281D] shadow-xs transition hover:bg-[#1F4E37] hover:text-white"
                            aria-label={t.decreaseQuantity}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <div className="text-center">
                            <span className="font-mono text-sm font-bold text-[#14281D]">
                              {inCartQty} <LocalizedText primary={t.inCart} secondary={t.secondary?.inCart} />
                            </span>
                            {inCartQty >= product.bulkMinQty && (
                              <span className="ml-1.5 rounded bg-[#1F4E37] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                <LocalizedText primary={t.bulkRate} secondary={t.secondary?.bulkRate} />
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => updateCartQty(product.id, inCartQty + 1)}
                            disabled={inCartQty >= product.stock}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1F4E37] text-white transition hover:bg-[#173B29] disabled:opacity-40"
                            aria-label={t.increaseQuantity}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={() => onSelectProduct(product)}
                            className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-[#D7D0C3] px-3 py-2.5 text-sm font-bold text-[#174D35] transition hover:bg-[#F3EFE6]"
                          >
                            <LocalizedText primary={t.viewDetails} secondary={t.secondary?.viewDetails} />
                          </button>
                          <button
                            onClick={() => handleAdd(product.id)}
                            disabled={product.stock < (product.minOrderQty || 1)}
                            className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#174D35] px-3 py-2.5 text-sm font-bold text-white transition hover:bg-[#103726] disabled:opacity-40"
                          >
                            {addedFeedback === product.id ? (
                              <>
                                <Check className="h-4 w-4 text-emerald-300" />
                                <LocalizedText primary={t.added} secondary={t.secondary?.added} />
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="h-4 w-4" />
                                <LocalizedText primary={t.addToCart} secondary={t.secondary?.addToCart} />
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
