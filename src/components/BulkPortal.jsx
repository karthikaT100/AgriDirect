import {
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Package,
  Send,
  ShoppingBag,
} from 'lucide-react';
import { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { TN_DISTRICTS } from '../data/mockMarketplace';
import { getCopy, getLocalizedProductText } from '../data/translations';
import LocalizedText from './LocalizedText';
import {
  isValidEmail,
  sanitizeText,
  validatePositiveNumber,
} from '../utils/validation';

const BUYER_TYPES = [
  'Hotel',
  'Restaurant',
  'Grocery Shop',
  'Retailer',
  'Wholesale Buyer',
];

export default function BulkPortal() {
  const {
    user,
    listings,
    farmerById,
    bulkEnquiries,
    createBulkEnquiry,
    submitFarmerQuote,
    acceptBulkQuote,
    addToCart,
    setBuyerMode,
    langMode,
  } = useMarketplace();
  const t = getCopy(langMode);

  const [form, setForm] = useState({
    businessName:
      user?.role === 'business'
        ? user.name
        : 'Madras Kitchens Co.',
    businessType: user?.businessType || 'Restaurant',
    contactEmail: user?.email || '',
    requestedCrop: listings[0]
      ? getLocalizedProductText(listings[0], langMode).name
      : '',
    preferredDistrict: 'Thanjavur',
    quantityKg: 100,
    targetPricePerKg: 85,
    requiredBy: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10),
    notes: '',
  });
  const [formError, setFormError] = useState('');
  const [submittedOk, setSubmittedOk] = useState(false);
  const [quoteDraft, setQuoteDraft] = useState({ price: '', notes: '' });
  const formErrorKey = [
    'businessNameRequired',
    'validEmail',
    'cropRequired',
    'minQuantityError',
    'validTargetPrice',
    'dateCannotBePast',
    'positiveQuoteError',
  ].find((key) => t[key] === formError);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    const bizName = sanitizeText(form.businessName, 120);
    const crop = sanitizeText(form.requestedCrop, 150);
    const qty = validatePositiveNumber(form.quantityKg, 10, 50000);
    const targetPrice = form.targetPricePerKg
      ? validatePositiveNumber(form.targetPricePerKg, 5, 10000)
      : null;

    if (bizName.length < 2) {
      setFormError(t.businessNameRequired);
      return;
    }
    if (!isValidEmail(form.contactEmail)) {
      setFormError(t.validEmail);
      return;
    }
    if (!crop) {
      setFormError(t.cropRequired);
      return;
    }
    if (!qty) {
      setFormError(t.minQuantityError);
      return;
    }
    if (form.targetPricePerKg && !targetPrice) {
      setFormError(t.validTargetPrice);
      return;
    }
    if (form.requiredBy && new Date(`${form.requiredBy}T00:00:00`) < new Date(new Date().toDateString())) {
      setFormError(t.dateCannotBePast);
      return;
    }

    createBulkEnquiry({
      businessName: bizName,
      businessType: form.businessType,
      contactEmail: form.contactEmail.trim(),
      requestedCrop: crop,
      preferredDistrict: form.preferredDistrict,
      quantityKg: qty,
      targetPricePerKg: targetPrice,
      requiredBy: form.requiredBy,
      notes: sanitizeText(form.notes, 300),
    });

    setSubmittedOk(true);
    setForm((prev) => ({ ...prev, notes: '' }));
    setTimeout(() => setSubmittedOk(false), 3000);
  };

  const handleQuoteSubmit = (event, enquiryId) => {
    event.preventDefault();
    const price = validatePositiveNumber(quoteDraft.price, 1, 1000000);
    if (!price) {
      setFormError(t.positiveQuoteError);
      return;
    }
    submitFarmerQuote(enquiryId, price, sanitizeText(quoteDraft.notes, 300));
    setQuoteDraft({ price: '', notes: '' });
    setFormError('');
  };

  const handleQuickBulkOrder = (product) => {
    setBuyerMode('business');
    addToCart(product.id, product.bulkMinQty || 5);
  };

  const renderRequestedCrop = (cropName) => {
    const product = listings.find(
      (item) => item.name === cropName || item.taName === cropName
    );
    if (!product) return cropName;
    const text = getLocalizedProductText(product, langMode);
    return <LocalizedText primary={text.name} secondary={text.secondaryName} />;
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-3xl border border-[#D4E2D7] bg-[#13291E] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-200">
              <Building2 className="h-3.5 w-3.5" />
              <LocalizedText primary={t.bulkEyebrow} secondary={t.secondary?.bulkEyebrow} />
            </span>
            <h2 className="mt-2 font-serif text-3xl text-white sm:text-4xl">
              <LocalizedText primary={t.bulkTitle} secondary={t.secondary?.bulkTitle} />
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-emerald-100/80">
              <LocalizedText primary={t.bulkDescription} secondary={t.secondary?.bulkDescription} />
            </p>
          </div>
          <span className="self-start rounded-full border border-amber-300/40 bg-amber-500/15 px-3.5 py-1.5 font-mono text-xs font-bold text-amber-200">
            <LocalizedText primary={t.bulkToolsLabel} secondary={t.secondary?.bulkToolsLabel} />
          </span>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Bulk Enquiry Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[#E2DDD0] bg-white p-6 shadow-xs lg:col-span-5"
        >
          <h3 className="text-lg font-bold text-[#14281D]">
            <LocalizedText primary={t.submitRequest} secondary={t.secondary?.submitRequest} />
          </h3>
          <p className="mt-1 text-xs text-[#5B685E]">
            <LocalizedText primary={t.requestStorageNote} secondary={t.secondary?.requestStorageNote} />
          </p>

          {formError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
            >
              <LocalizedText primary={formError} secondary={t.secondary?.[formErrorKey]} />
            </div>
          )}

          {submittedOk && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-[#1F4E37]">
              <CheckCircle2 className="h-4 w-4" />
              <LocalizedText primary={t.requestSaved} secondary={t.secondary?.requestSaved} />
            </div>
          )}

          <div className="mt-4 space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                  <LocalizedText primary={t.businessName} secondary={t.secondary?.businessName} />
                </label>
                <input
                  type="text"
                  required
                  value={form.businessName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, businessName: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3 py-2 text-sm text-[#14281D]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                  <LocalizedText primary={t.buyerCategory} secondary={t.secondary?.buyerCategory} />
                </label>
                <select
                  value={form.businessType}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, businessType: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3 py-2 text-sm font-medium text-[#14281D]"
                >
                  {BUYER_TYPES.map((bt) => (
                    <option key={bt} value={bt}>
                      {langMode === 'ta-en'
                        ? `${t.buyerTypes[bt]} / ${t.secondary.buyerTypes[bt]}`
                        : t.buyerTypes[bt]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                <LocalizedText primary={t.contactEmail} secondary={t.secondary?.contactEmail} />
              </label>
              <input
                type="email"
                required
                placeholder="procurement@business.in"
                value={form.contactEmail}
                onChange={(e) =>
                  setForm((f) => ({ ...f, contactEmail: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3 py-2 text-sm text-[#14281D]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                <LocalizedText primary={t.requestedProduce} secondary={t.secondary?.requestedProduce} />
              </label>
              <input
                type="text"
                required
                list="tn-crop-suggestions"
                value={form.requestedCrop}
                onChange={(e) =>
                  setForm((f) => ({ ...f, requestedCrop: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3 py-2 text-sm text-[#14281D]"
              />
              <datalist id="tn-crop-suggestions">
                {listings.map((l) => (
                  <option
                    key={l.id}
                    value={langMode === 'ta' ? l.taName || l.name : l.name}
                    label={langMode === 'ta-en' && l.taName ? `${l.name} · ${l.taName}` : undefined}
                  />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                  <LocalizedText primary={t.preferredDistrict} secondary={t.secondary?.preferredDistrict} />
                </label>
                <select
                  value={form.preferredDistrict}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, preferredDistrict: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3 py-2 text-sm font-medium text-[#14281D]"
                >
                  {TN_DISTRICTS.filter((d) => d !== 'All Districts').map((d) => (
                    <option key={d} value={d}>
                      {langMode === 'ta'
                        ? t.districtLabels[d] || d
                        : langMode === 'ta-en'
                        ? `${d} · ${t.secondary.districtLabels[d] || d}`
                        : d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                  <LocalizedText primary={t.requiredBy} secondary={t.secondary?.requiredBy} />
                </label>
                <input
                  type="date"
                  value={form.requiredBy}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, requiredBy: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3 py-2 text-sm text-[#14281D]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                  <LocalizedText primary={t.quantityKg} secondary={t.secondary?.quantityKg} />
                </label>
                <input
                  type="number"
                  min="10"
                  required
                  value={form.quantityKg}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, quantityKg: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3 py-2 font-mono text-sm font-bold text-[#14281D]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                  <LocalizedText primary={t.targetPrice} secondary={t.secondary?.targetPrice} />
                </label>
                <input
                  type="number"
                  min="5"
                  value={form.targetPricePerKg}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, targetPricePerKg: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3 py-2 font-mono text-sm font-bold text-[#1F4E37]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                <LocalizedText primary={t.packagingNotes} secondary={t.secondary?.packagingNotes} />
              </label>
              <textarea
                rows={2}
                placeholder={t.secondary?.packagingNotes
                  ? `${t.packagingNotes} · ${t.secondary.packagingNotes}`
                  : t.packagingNotes}
                value={form.notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3 py-2 text-sm text-[#14281D]"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1F4E37] py-3 text-sm font-bold text-white transition hover:bg-[#173B29]"
            >
              <Send className="h-4 w-4" />
              <LocalizedText primary={t.submitRequest} secondary={t.secondary?.submitRequest} />
            </button>
          </div>
        </form>

        {/* Right: Active Enquiries & Farmer Quotations + MOQ Quick Table */}
        <div className="space-y-6 lg:col-span-7">
          {/* Bulk Enquiries & Quotations */}
          <div className="rounded-3xl border border-[#E2DDD0] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#14281D]">
                <ClipboardCheck className="h-5 w-5 text-[#1F4E37]" />
                <LocalizedText
                  primary={`${t.enquiriesAndQuotes} (${bulkEnquiries.length})`}
                  secondary={t.secondary ? `${t.secondary.enquiriesAndQuotes} (${bulkEnquiries.length})` : null}
                />
              </h3>
              <span className="text-[11px] font-semibold text-[#5B685E]">
                <LocalizedText primary={t.quoteTracker} secondary={t.secondary?.quoteTracker} />
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {bulkEnquiries.length === 0 && (
                <p className="rounded-xl border border-dashed border-[#D4CCB9] p-5 text-center text-sm text-[#5B685E]">
                  <LocalizedText primary={t.noEnquiries} secondary={t.secondary?.noEnquiries} />
                </p>
              )}
              {bulkEnquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="rounded-2xl border border-[#EAE4D7] bg-[#FAF8F4] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#1F4E37]">
                        {enq.id}
                      </span>
                      <span className="ml-2 text-sm font-bold text-[#14281D]">
                        {renderRequestedCrop(enq.requestedCrop)}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        enq.status === 'Accepted'
                          ? 'bg-emerald-100 text-emerald-800'
                          : enq.status === 'Quoted'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      <LocalizedText
                        primary={enq.status === 'Open'
                          ? t.requestStatusOpen
                          : enq.status === 'Quoted'
                          ? t.requestStatusQuoted
                          : enq.status === 'Accepted'
                          ? t.requestStatusAccepted
                          : enq.status}
                        secondary={t.secondary
                          ? enq.status === 'Open'
                            ? t.secondary.requestStatusOpen
                            : enq.status === 'Quoted'
                            ? t.secondary.requestStatusQuoted
                            : enq.status === 'Accepted'
                            ? t.secondary.requestStatusAccepted
                            : enq.status
                          : null}
                      />
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-[#5B685E]">
                    {enq.businessName} ({t.buyerTypes[enq.businessType] || enq.businessType}) •{' '}
                    <strong>{enq.quantityKg} kg</strong> •{' '}
                    <LocalizedText
                      primary={`${t.district}: ${t.districtLabels[enq.preferredDistrict] || enq.preferredDistrict}`}
                      secondary={t.secondary
                        ? `${t.secondary.district}: ${t.secondary.districtLabels[enq.preferredDistrict] || enq.preferredDistrict}`
                        : null}
                    />
                    {enq.targetPricePerKg
                      ? (
                        <>
                          {' • '}
                          <LocalizedText
                            primary={`${t.targetPrice}: ₹${enq.targetPricePerKg}/kg`}
                            secondary={t.secondary ? `${t.secondary.targetPrice}: ₹${enq.targetPricePerKg}/kg` : null}
                          />
                        </>
                      )
                      : ''}
                  </p>
                  {enq.notes && (
                    <p className="mt-1 text-xs italic text-[#66756A]">
                      “{enq.notes}”
                    </p>
                  )}

                  {enq.status === 'Open' && user?.role === 'farmer' && (
                    <form
                      onSubmit={(event) => handleQuoteSubmit(event, enq.id)}
                      className="mt-3 flex flex-wrap items-end gap-2"
                    >
                      <label className="text-xs font-semibold text-[#425247]">
                        <LocalizedText primary={t.quotePrice} secondary={t.secondary?.quotePrice} />
                        <input
                          type="number"
                          min="1"
                          required
                          value={quoteDraft.price}
                          onChange={(event) =>
                            setQuoteDraft((draft) => ({ ...draft, price: event.target.value }))
                          }
                          className="mt-1 block w-32 rounded-lg border border-[#D7D0C3] bg-white px-2.5 py-2"
                        />
                      </label>
                      <label className="min-w-40 flex-1 text-xs font-semibold text-[#425247]">
                        <LocalizedText primary={t.note} secondary={t.secondary?.note} />
                        <input
                          type="text"
                          value={quoteDraft.notes}
                          onChange={(event) =>
                            setQuoteDraft((draft) => ({ ...draft, notes: event.target.value }))
                          }
                          className="mt-1 block w-full rounded-lg border border-[#D7D0C3] bg-white px-2.5 py-2"
                        />
                      </label>
                      <button
                        type="submit"
                        className="rounded-full bg-[#1F4E37] px-4 py-2 text-xs font-bold text-white"
                      >
                        <LocalizedText primary={t.submitQuote} secondary={t.secondary?.submitQuote} />
                      </button>
                    </form>
                  )}

                  {enq.farmerQuotePrice && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C8DEC9] bg-white px-3.5 py-2.5">
                      <div className="text-xs">
                        <span className="font-bold text-[#1F4E37]">
                          <LocalizedText
                            primary={`${t.farmerQuote}: ₹${enq.farmerQuotePrice}/kg`}
                            secondary={t.secondary ? `${t.secondary.farmerQuote}: ₹${enq.farmerQuotePrice}/kg` : null}
                          />
                        </span>
                        {enq.farmerQuoteNotes && (
                          <span className="ml-2 text-[#5B685E]">
                            — {enq.farmerQuoteNotes}
                          </span>
                        )}
                      </div>
                      {enq.status === 'Quoted' && user?.role !== 'farmer' && (
                        <button
                          onClick={() => acceptBulkQuote(enq.id)}
                          className="rounded-full bg-[#1F4E37] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#173B29]"
                        >
                          <LocalizedText primary={t.acceptQuote} secondary={t.secondary?.acceptQuote} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* MOQ & Wholesale Catalog Quick Order */}
          <div className="rounded-3xl border border-[#E2DDD0] bg-white p-6 shadow-xs">
            <h3 className="flex items-center gap-2 text-lg font-bold text-[#14281D]">
              <Package className="h-5 w-5 text-[#D96B27]" />
              <LocalizedText primary={t.bulkTableTitle} secondary={t.secondary?.bulkTableTitle} />
            </h3>
            <p className="mt-1 text-xs text-[#5B685E]">
              <LocalizedText primary={t.quickBulkOrder} secondary={t.secondary?.quickBulkOrder} />
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F4] text-[10px] font-bold uppercase tracking-wider text-[#5B685E]">
                  <tr>
                    <th className="px-3 py-2.5"><LocalizedText primary={t.crop} secondary={t.secondary?.crop} /></th>
                    <th className="px-3 py-2.5"><LocalizedText primary={t.originDistrict} secondary={t.secondary?.originDistrict} /></th>
                    <th className="px-3 py-2.5"><LocalizedText primary={t.minimumOrder} secondary={t.secondary?.minimumOrder} /></th>
                    <th className="px-3 py-2.5"><LocalizedText primary={t.bulkRate} secondary={t.secondary?.bulkRate} /></th>
                    <th className="px-3 py-2.5 text-right"><LocalizedText primary={t.submitQuote} secondary={t.secondary?.submitQuote} /></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAE0]">
                  {listings.slice(0, 6).map((item) => {
                    const farmer = farmerById[item.farmerId];
                    return (
                      <tr key={item.id}>
                        <td className="px-3 py-2.5 font-bold text-[#14281D]">
                          <LocalizedText
                            primary={getLocalizedProductText(item, langMode).name}
                            secondary={getLocalizedProductText(item, langMode).secondaryName}
                          />
                          <span className="block font-normal text-[#66756A]">
                            {item.unit}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-[#425247]">
                          {t.districtLabels[item.originDistrict || farmer?.district] || item.originDistrict || farmer?.district}
                        </td>
                        <td className="px-3 py-2.5 font-mono font-bold">
                          {item.bulkMinQty}+ <LocalizedText primary={t.units} secondary={t.secondary?.units} />
                        </td>
                        <td className="px-3 py-2.5 font-mono font-bold text-[#1F4E37]">
                          ₹{item.bulkPrice}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            onClick={() => handleQuickBulkOrder(item)}
                            disabled={item.stock < item.bulkMinQty}
                            className="inline-flex items-center gap-1 rounded-full bg-[#14281D] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#1F4E37] disabled:opacity-40"
                          >
                            <ShoppingBag className="h-3 w-3" />
                            <LocalizedText
                              primary={`${t.addBulk} ${item.bulkMinQty}`}
                              secondary={t.secondary ? `${t.secondary.addBulk} ${item.bulkMinQty}` : null}
                            />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
