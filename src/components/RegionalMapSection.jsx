import { MapPin, Sprout } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { REGIONS } from '../data/mockMarketplace';
import { getCopy, getLocalizedFarmerName, getLocalizedProductText } from '../data/translations';
import LocalizedText from './LocalizedText';

export default function RegionalMapSection({
  highlightedFarmerId,
  setHighlightedFarmerId,
  onFilterByRegion,
  onSelectFarmer,
}) {
  const { farmers, listings, langMode } = useMarketplace();
  const activeFarmer =
    farmers.find((farmer) => farmer.id === highlightedFarmerId) || farmers[0];
  const activeListings = listings.filter(
    (listing) => listing.farmerId === activeFarmer?.id
  );
  const activeFarmerName = activeFarmer
    ? getLocalizedFarmerName(activeFarmer, langMode)
    : null;
  const isTamil = langMode === 'ta';
  const t = getCopy(langMode);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-7">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1F4E37]">
          <MapPin className="h-4 w-4" />
          <LocalizedText primary={t.mapEyebrow} secondary={t.secondary?.mapEyebrow} />
        </p>
        <h2 className="mt-1 font-serif text-3xl text-[#14281D] sm:text-4xl">
          <LocalizedText primary={t.mapTitle} secondary={t.secondary?.mapTitle} />
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#56665B]">
          <LocalizedText primary={t.mapSampleLocationNotice} secondary={t.secondary?.mapSampleLocationNotice} />
        </p>
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-12">
        <div className="min-w-0 rounded-3xl border border-[#E2DDD0] bg-white p-5 shadow-xs lg:col-span-4">
          <h3 className="text-sm font-bold text-[#14281D]">
            <LocalizedText primary={t.mapDistrictProfiles} secondary={t.secondary?.mapDistrictProfiles} />
          </h3>
          <div className="mt-3 space-y-2">
            {farmers.map((farmer) => {
              const selected = farmer.id === activeFarmer?.id;
              const farmerName = getLocalizedFarmerName(farmer, langMode);
              return (
                <button
                  key={farmer.id}
                  type="button"
                  onClick={() => setHighlightedFarmerId(farmer.id)}
                  aria-pressed={selected}
                  className={`w-full rounded-2xl border p-3 text-left transition ${
                    selected
                      ? 'border-[#1F4E37] bg-[#EFF6F1]'
                      : 'border-[#EAE4D7] bg-[#FAF8F4] hover:border-[#1F4E37]/40'
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#14281D]">
                      <LocalizedText
                        primary={t.districtLabels[farmer.district] || farmer.district}
                        secondary={t.secondary?.districtLabels[farmer.district]}
                        secondaryClassName="block text-[9px] font-medium leading-tight opacity-80"
                      />
                    </span>
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-[#5B685E]">
                    <LocalizedText
                      primary={farmerName.name}
                      secondary={farmerName.secondaryName}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {activeFarmer && (
          <div className="min-w-0 rounded-3xl border border-[#E2DDD0] bg-white p-6 shadow-xs lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="mt-2 text-xl font-bold text-[#14281D]">
                  <LocalizedText
                    primary={activeFarmerName.name}
                    secondary={activeFarmerName.secondaryName}
                  />
                </h3>
                <p className="mt-1 flex items-center gap-1 text-sm text-[#5B685E]">
                  <MapPin className="h-3.5 w-3.5 text-[#D96B27]" />
                  <LocalizedText
                    primary={`${t.districtLabels[activeFarmer.district] || activeFarmer.district} · Tamil Nadu`}
                    secondary={langMode === 'ta-en'
                      ? `${t.secondary.districtLabels[activeFarmer.district] || activeFarmer.district} · தமிழ்நாடு`
                      : null}
                  />
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectFarmer(activeFarmer)}
                className="rounded-full border border-[#D4CCB9] px-4 py-2 text-xs font-bold text-[#14281D] hover:bg-[#F3EFE6]"
              >
                <LocalizedText primary={t.mapViewProfile} secondary={t.secondary?.mapViewProfile} />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#4B5A50]">
              <LocalizedText
                primary={isTamil ? activeFarmer.bioTa || activeFarmer.bio : activeFarmer.bio}
                secondary={langMode === 'ta-en' ? activeFarmer.bioTa : null}
              />
            </p>
            <div className="mt-5 border-t border-[#EEE9DE] pt-4">
              <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                <Sprout className="h-4 w-4 text-[#1F4E37]" />
                <LocalizedText primary={t.mapListings} secondary={t.secondary?.mapListings} /> ({activeListings.length})
              </h4>
              {activeListings.length ? (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {activeListings.map((item) => (
                    <div key={item.id} className="rounded-xl border border-[#EAE4D7] bg-[#FAF8F4] p-3">
                      <p className="font-semibold text-[#14281D]">
                        <LocalizedText
                          primary={getLocalizedProductText(item, langMode).name}
                          secondary={getLocalizedProductText(item, langMode).secondaryName}
                        />
                      </p>
                      <p className="mt-1 text-xs text-[#5B685E]">
                        {item.unit} · ₹{item.retailPrice}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-[#5B685E]">
                  <LocalizedText primary={t.mapNoListings} secondary={t.secondary?.mapNoListings} />
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onFilterByRegion(activeFarmer.regionId)}
              className="mt-5 rounded-full bg-[#1F4E37] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#173B29]"
            >
              <LocalizedText primary={t.mapShopRegion} secondary={t.secondary?.mapShopRegion} />
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-2 text-[11px] text-[#5B685E]">
        {REGIONS.filter((region) => region.id !== 'all').map((region) => (
          <span key={region.id} className="rounded-full border border-[#DDD6C8] bg-white px-3 py-1">
            <LocalizedText
              primary={isTamil ? region.ta : region.name}
              secondary={langMode === 'ta-en' ? region.ta : null}
            />
          </span>
        ))}
      </div>
    </section>
  );
}
