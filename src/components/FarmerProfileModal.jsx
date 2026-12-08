import { MapPin, Plus, X } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

export default function FarmerProfileModal({ farmer, onClose, onJumpToMap }) {
  const { listings, addToCart, getUnitPrice } = useMarketplace();

  if (!farmer) return null;

  const farmProducts = listings.filter((p) => p.farmerId === farmer.id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Sample farmer profile: ${farmer.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#DFD8C8] bg-[#FAF8F4] p-6 shadow-2xl sm:p-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD6C8] bg-white text-[#14281D] hover:bg-[#F1EDE4]"
          aria-label="Close farmer profile"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-white shadow-md"
            style={{ backgroundColor: farmer.accentColor }}
          >
            {farmer.avatarInitials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif text-3xl text-[#14281D]">{farmer.name}</h3>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-900">
                Sample profile · Not verified
              </span>
            </div>
            <p className="mt-1 text-sm text-[#56665B]">
              {farmer.owner} • {farmer.regionName} ({farmer.acreage})
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-[#E2DDD0] bg-white p-4 sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#66756A]">
              <MapPin className="h-3 w-3 text-[#D96B27]" />
              District
            </p>
            <p className="mt-1 text-xs font-bold text-[#14281D]">{farmer.district}, Tamil Nadu</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#66756A]">Location precision</p>
            <p className="mt-1 text-xs font-bold text-[#14281D]">District-level sample only</p>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#425247]">{farmer.bio}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {farmer.certifications.map((cert) => (
            <span
              key={cert}
              className="rounded-full border border-[#D4E2D7] bg-[#EFF6F1] px-3 py-1 text-xs font-semibold text-[#1F4E37]"
            >
              ✓ {cert}
            </span>
          ))}
        </div>

        {/* Farm Catalog */}
        <div className="mt-6 border-t border-[#E3DDD0] pt-5">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#14281D]">
              Active Farm Lots ({farmProducts.length})
            </h4>
            <button
              onClick={() => {
                onClose();
                onJumpToMap(farmer);
              }}
              className="text-xs font-bold text-[#1F4E37] hover:underline"
            >
              Locate on Regional Map →
            </button>
          </div>

          <div className="mt-3 space-y-3">
            {farmProducts.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2DDD0] bg-white p-3.5"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                  <div>
                    <p className="font-bold text-[#14281D]">{item.name}</p>
                    <p className="text-xs text-[#5B685E]">
                      {item.unit} • {item.stock} available • {item.harvestedAgo}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="font-mono text-base font-extrabold text-[#14281D]">
                      ₹{getUnitPrice(item, 1)}
                    </p>
                    <p className="font-mono text-[11px] text-[#869289] line-through">
                      ₹{item.marketPrice}
                    </p>
                  </div>
                  <button
                    onClick={() => addToCart(item.id, 1)}
                    className="flex items-center gap-1 rounded-full bg-[#1F4E37] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#173B29]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
