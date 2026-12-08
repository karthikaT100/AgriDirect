import { AlertCircle, BarChart3, Clock, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { TN_DISTRICTS } from '../data/mockMarketplace';
import { getCopy, getLocalizedProductText } from '../data/translations';
import LocalizedText from './LocalizedText';

export default function PriceDiscoverySection() {
  const { listings, farmerById, langMode } = useMarketplace();
  const t = getCopy(langMode);
  const [districtFilter, setDistrictFilter] = useState('All Districts');

  const rows = useMemo(() => {
    return listings.filter((item) => {
      if (districtFilter === 'All Districts') return true;
      const d = item.originDistrict || farmerById[item.farmerId]?.district;
      return d === districtFilter;
    });
  }, [listings, farmerById, districtFilter]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1F4E37]">
            <BarChart3 className="h-4 w-4" />
            <LocalizedText primary={t.priceEyebrow} secondary={t.secondary?.priceEyebrow} />
          </div>
          <h2 className="mt-1 font-serif text-3xl text-[#14281D] sm:text-4xl">
            <LocalizedText primary={t.priceTitle} secondary={t.secondary?.priceTitle} />
          </h2>
        </div>

        <div className="flex min-w-0 max-w-full items-center gap-2">
          <MapPin className="h-4 w-4 text-[#1F4E37]" />
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            aria-label={t.allDistricts}
            className="min-w-0 max-w-full rounded-full border border-[#D7D0C3] bg-white px-4 py-2 text-sm font-medium text-[#14281D] focus:border-[#1F4E37] focus:outline-none"
          >
            {TN_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {langMode === 'ta'
                  ? t.districtLabels[d] || d
                  : langMode === 'ta-en' && d !== 'All Districts'
                  ? `${d} · ${t.secondary.districtLabels[d] || d}`
                  : langMode === 'ta-en'
                  ? `${t.allDistricts} · ${t.secondary.allDistricts}`
                  : d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Price reference details */}
      <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-amber-300/70 bg-amber-50/80 p-4 text-xs text-amber-950 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">
              <LocalizedText primary={t.priceNoticeTitle} secondary={t.secondary?.priceNoticeTitle} />
            </p>
            <p className="mt-0.5 text-amber-900/85">
              <LocalizedText primary={t.priceNotice} secondary={t.secondary?.priceNotice} />
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-amber-200/80 px-3 py-1 font-mono text-[10px] font-bold uppercase text-amber-950">
          <LocalizedText primary={t.marketReference} secondary={t.secondary?.marketReference} />
        </span>
      </div>

      {/* Transparent Comparison Table */}
      <div className="mt-6 overflow-hidden rounded-3xl border border-[#E2DDD0] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F4] text-[11px] font-bold uppercase tracking-wider text-[#5B685E]">
              <tr>
                <th className="px-6 py-3.5"><LocalizedText primary={t.crop} secondary={t.secondary?.crop} /></th>
                <th className="px-4 py-3.5"><LocalizedText primary={t.district} secondary={t.secondary?.district} /></th>
                <th className="px-4 py-3.5"><LocalizedText primary={t.farmGate} secondary={t.secondary?.farmGate} /> (₹)</th>
                <th className="px-4 py-3.5"><LocalizedText primary={t.directRetail} secondary={t.secondary?.directRetail} /> (₹)</th>
                <th className="px-4 py-3.5"><LocalizedText primary={t.businessBulk} secondary={t.secondary?.businessBulk} /> (₹)</th>
                <th className="px-4 py-3.5"><LocalizedText primary={t.marketReference} secondary={t.secondary?.marketReference} /> (₹)</th>
                <th className="px-4 py-3.5"><LocalizedText primary={t.spread} secondary={t.secondary?.spread} /></th>
                <th className="px-6 py-3.5"><LocalizedText primary={t.updated} secondary={t.secondary?.updated} /></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE0]">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-10 text-center text-sm text-[#5B685E]"
                  >
                    <LocalizedText
                      primary={`${t.noPriceListings} ${t.districtLabels[districtFilter] || districtFilter}`}
                      secondary={t.secondary
                        ? `${t.secondary.noPriceListings} ${t.secondary.districtLabels[districtFilter] || districtFilter}`
                        : null}
                    />
                  </td>
                </tr>
              ) : (
                rows.map((item) => {
                  const farmer = farmerById[item.farmerId];
                  const district = item.originDistrict || farmer?.district || 'TN';
                  const farmGate = item.farmGatePrice;
                  const productText = getLocalizedProductText(item, langMode);
                  const diffPct = Math.round(
                    ((item.marketPrice - item.retailPrice) /
                      Math.max(1, item.marketPrice)) *
                      100
                  );

                  return (
                    <tr key={item.id} className="hover:bg-[#FCFBF8]">
                      <td className="px-6 py-3.5">
                        <p className="font-bold text-[#14281D]">
                          <LocalizedText primary={productText.name} secondary={productText.secondaryName} />
                        </p>
                        <span className="text-[11px] text-[#66756A]">
                          {item.unit}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-[#2E3D33]">
                        {t.districtLabels[district] || district}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-bold text-[#1F4E37]">
                        {farmGate === undefined || farmGate === null ? '—' : `₹${farmGate}`}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-bold text-[#14281D]">
                        ₹{item.retailPrice}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[#2E3D33]">
                        ₹{item.bulkPrice}
                        <span className="block text-[10px] text-[#66756A]">
                          ({item.bulkMinQty}+ <LocalizedText primary={t.units} secondary={t.secondary?.units} />)
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[#758279] line-through">
                        ₹{item.marketPrice}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-full bg-[#E8F2EB] px-2.5 py-1 font-mono text-[11px] font-bold text-[#1F4E37]">
                          -{diffPct}%
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-xs text-[#5B685E]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {(item.priceUpdatedAt || '').replace(/\s*\((Demo|Farmer Entry|Updated)\)/gi, '') || '—'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
