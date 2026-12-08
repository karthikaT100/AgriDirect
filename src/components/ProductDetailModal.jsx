import {
  Calendar,
  Check,
  Heart,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  getCopy,
  getLocalizedFarmerName,
  getLocalizedHarvestDate,
  getLocalizedProductText,
} from '../data/translations';
import LocalizedText from './LocalizedText';

export default function ProductDetailModal({
  product,
  onClose,
  onSelectFarmer,
}) {
  const {
    farmerById,
    wishlist,
    toggleWishlist,
    addToCart,
    getUnitPrice,
    langMode,
  } = useMarketplace();

  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const t = getCopy(langMode);

  useEffect(() => {
    if (product) {
      setQty(product.minOrderQty || 1);
      setAdded(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const farmer = farmerById[product.farmerId];
  const farmerName = farmer ? getLocalizedFarmerName(farmer, langMode) : null;
  const productText = getLocalizedProductText(product, langMode);
  const harvestDate = getLocalizedHarvestDate(product, langMode);
  const isWishlisted = wishlist.includes(product.id);
  const unitPrice = getUnitPrice(product, qty);
  const lineTotal = unitPrice * qty;
  const savingsPct = Math.round(
    ((product.marketPrice - unitPrice) / Math.max(1, product.marketPrice)) * 100
  );
  const isLowStock = product.stock > 0 && product.stock <= 25;
  const belowMinimumOrder = product.stock < (product.minOrderQty || 1);

  const handleAdd = () => {
    const ok = addToCart(product.id, qty);
    if (ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1400);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#DFD8C8] bg-[#FAF8F4] shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD6C8] bg-white/95 text-[#14281D] shadow-xs hover:bg-[#F3EFE6]"
          aria-label={t.close}
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Image */}
          <div className="relative min-h-[260px] bg-[#EFECE3] md:col-span-5">
            <img
              src={product.image}
              alt={productText.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                  product.stock === 0
                    ? 'bg-red-600 text-white'
                    : isLowStock
                    ? 'bg-amber-500 text-white'
                    : 'bg-[#1F4E37] text-white'
                }`}
              >
                <LocalizedText
                  primary={product.stock === 0
                    ? t.outOfStock
                    : isLowStock
                    ? `${t.lowStockCount} (${product.stock})`
                    : `${t.inStock} (${product.stock})`}
                  secondary={t.secondary
                    ? product.stock === 0
                      ? t.secondary.outOfStock
                      : isLowStock
                      ? `${t.secondary.lowStockCount} (${product.stock})`
                      : `${t.secondary.inStock} (${product.stock})`
                    : null}
                />
              </span>
            </div>
          </div>

          {/* Right Info */}
          <div className="flex flex-col p-6 md:col-span-7 sm:p-7">
            <div className="flex items-center justify-between gap-2 pr-8">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1F4E37]">
                <LocalizedText
                  primary={t.categoryLabels[product.category] || product.category}
                  secondary={t.secondary?.categoryLabels[product.category]}
                />
              </span>
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold transition ${
                  isWishlisted
                    ? 'border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-[#DDD6C8] bg-white text-[#425247] hover:bg-[#F3EFE6]'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-rose-600 text-rose-600' : ''}`}
                />
                <LocalizedText
                  primary={isWishlisted ? t.wishlistSaved : t.wishlistSave}
                  secondary={isWishlisted ? t.secondary?.wishlistSaved : t.secondary?.wishlistSave}
                />
              </button>
            </div>

            <h3 className="mt-2 font-serif text-2xl leading-snug text-[#14281D] sm:text-3xl">
              <LocalizedText primary={productText.name} secondary={productText.secondaryName} />
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-[#46564B]">
              <LocalizedText primary={productText.description} secondary={productText.secondaryDescription} />
            </p>

            {/* Origin & Harvest Metadata */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl border border-[#E2DDD0] bg-white p-3.5 text-xs">
              <div>
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-[#66756A]">
                  <MapPin className="h-3 w-3 text-[#D96B27]" />
                  <LocalizedText primary={t.originDistrict} secondary={t.secondary?.originDistrict} />
                </span>
                <p className="mt-0.5 font-bold text-[#14281D]">
                  <LocalizedText
                    primary={`${t.districtLabels[product.originDistrict || farmer?.district] || product.originDistrict || farmer?.district}, ${t.stateName}`}
                    secondary={langMode === 'ta-en'
                      ? `${t.secondary.districtLabels[product.originDistrict || farmer?.district] || product.originDistrict || farmer?.district}, ${t.secondary.stateName}`
                      : null}
                  />
                </p>
              </div>
              <div>
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-[#66756A]">
                  <Calendar className="h-3 w-3 text-[#1F4E37]" />
                  <LocalizedText primary={t.harvestDate} secondary={t.secondary?.harvestDate} />
                </span>
                <p className="mt-0.5 font-bold text-[#14281D]">
                  <LocalizedText primary={harvestDate.primary} secondary={harvestDate.secondary} />
                </p>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-[#66756A]">
                  <LocalizedText primary={t.packUnit} secondary={t.secondary?.packUnit} />
                </span>
                <p className="mt-0.5 font-mono font-bold text-[#14281D]">
                  {product.unit}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-[#66756A]">
                  <LocalizedText primary={t.minimumOrderQty} secondary={t.secondary?.minimumOrderQty} />
                </span>
                <p className="mt-0.5 font-mono font-bold text-[#14281D]">
                  {product.minOrderQty || 1} <LocalizedText primary={t.units} secondary={t.secondary?.units} /> ({t.bulkRate}: {product.bulkMinQty}+)
                </p>
              </div>
            </div>

            {/* Transparent Price Breakdown */}
            <div className="mt-4 rounded-2xl border border-[#D4E2D7] bg-[#EFF6F1] p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#1F4E37]">
                    <LocalizedText
                      primary={qty >= product.bulkMinQty ? t.bulkTierApplied : t.retailTier}
                      secondary={qty >= product.bulkMinQty
                        ? t.secondary?.bulkTierApplied
                        : t.secondary?.retailTier}
                    />
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-2xl font-extrabold text-[#14281D]">
                      ₹{unitPrice}
                    </span>
                    <span className="font-mono text-xs text-[#758279] line-through">
                      ₹{product.marketPrice} (<LocalizedText primary={t.marketReference} secondary={t.secondary?.marketReference} />)
                    </span>
                  </div>
                </div>
                <span className="rounded-full bg-[#D96B27] px-2.5 py-1 font-mono text-[11px] font-bold text-white">
                  {savingsPct}% <LocalizedText primary={t.belowMarket} secondary={t.secondary?.belowMarket} />
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-3 border-t border-[#D4E2D7] pt-2 text-[11px] text-[#3C5646]">
                <span>
                  <LocalizedText primary={t.farmGatePrice} secondary={t.secondary?.farmGatePrice} />: <strong className="font-mono">₹{product.farmGatePrice || unitPrice}</strong>
                </span>
                <span>
                  <LocalizedText primary={t.bulkRate} secondary={t.secondary?.bulkRate} /> ({product.bulkMinQty}+):{' '}
                  <strong className="font-mono">₹{product.bulkPrice}</strong>
                </span>
              </div>
            </div>

            {/* Farmer Link */}
            {farmer && (
              <button
                onClick={() => {
                  onClose();
                  onSelectFarmer(farmer);
                }}
                className="mt-3 flex items-center justify-between rounded-xl border border-[#E2DDD0] bg-white px-3.5 py-2.5 text-left transition hover:border-[#1F4E37]"
              >
                <div>
                  <p className="text-xs font-bold text-[#14281D]">
                    <LocalizedText
                      primary={`${t.listedBy} ${farmerName.name}`}
                      secondary={farmerName.secondaryName
                        ? `${t.secondary.listedBy} ${farmerName.secondaryName}`
                        : null}
                    />
                  </p>
                  <p className="text-[11px] text-[#5B685E]">
                    <LocalizedText
                      primary={`${t.districtLabels[farmer.district] || farmer.district} · ${t.stateName}`}
                      secondary={langMode === 'ta-en'
                        ? `${t.secondary.districtLabels[farmer.district] || farmer.district} · ${t.secondary.stateName}`
                        : null}
                    />
                  </p>
                </div>
                <span className="text-xs font-bold text-[#1F4E37]">
                  <LocalizedText primary={t.viewFarmerProfile} secondary={t.secondary?.viewFarmerProfile} /> →
                </span>
              </button>
            )}

            {/* Quantity & Add to Cart */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-[#D7D0C3] bg-white p-1">
                <button
                  onClick={() =>
                    setQty((q) => Math.max(product.minOrderQty || 1, q - 1))
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF8F4] text-[#14281D] hover:bg-[#EFEAE0]"
                  aria-label={t.decreaseQuantity}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-8 text-center font-mono text-sm font-bold">
                  {qty}
                </span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  disabled={qty >= product.stock}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1F4E37] text-white disabled:opacity-40"
                  aria-label={t.increaseQuantity}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                onClick={handleAdd}
                disabled={belowMinimumOrder}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1F4E37] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#173B29] disabled:opacity-40"
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-300" />
                    <LocalizedText
                      primary={`${t.addedToCart} · ${qty}`}
                      secondary={t.secondary ? `${t.secondary.addedToCart} · ${qty}` : null}
                    />
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    <LocalizedText
                      primary={`${t.addToCart} • ₹${lineTotal.toLocaleString('en-IN')}`}
                      secondary={t.secondary ? `${t.secondary.addToCart} • ₹${lineTotal.toLocaleString('ta-IN')}` : null}
                    />
                  </>
                )}
              </button>
            </div>
            <p className="mt-2 flex items-center gap-1 text-[10px] text-[#66756A]">
              <Tag className="h-3 w-3" />
              <LocalizedText
                primary={`${t.updated}: ${(product.priceUpdatedAt || '').replace(/\s*\((Demo|Farmer Entry|Updated)\)/gi, '') || '—'}`}
                secondary={t.secondary
                  ? `${t.secondary.updated}: ${(product.priceUpdatedAt || '').replace(/\s*\((Demo|Farmer Entry|Updated)\)/gi, '') || '—'}`
                  : null}
              />
            </p>
            {belowMinimumOrder && (
              <p role="status" className="mt-2 text-xs font-semibold text-amber-800">
                <LocalizedText primary={t.belowMinimumStock} secondary={t.secondary?.belowMinimumStock} />
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
