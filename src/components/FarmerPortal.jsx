import {
  Calculator,
  CheckCircle2,
  Edit3,
  MapPin,
  PlusCircle,
  Save,
  Sprout,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { CATEGORIES } from '../data/mockMarketplace';
import { uploadProductImage } from '../lib/supabaseClient';
import { validateImageFile, validatePositiveNumber } from '../utils/validation';

export default function FarmerPortal({ onOpenAuth }) {
  const {
    user,
    farmers,
    listings,
    addHarvestListing,
    updateListing,
    deleteListing,
    updateFarmerProfile,
  } = useMarketplace();

  const [selectedFarmerId, setSelectedFarmerId] = useState(
    user?.farmerId || farmers[0]?.id || 'farm-1'
  );

  const activeFarmer =
    farmers.find((f) => f.id === selectedFarmerId) || farmers[0];
  const canManageListings = user?.role === 'farmer' && user?.farmerId === activeFarmer?.id;

  const [profileForm, setProfileForm] = useState({
    name: activeFarmer?.name || '',
    district: activeFarmer?.district || '',
    bio: activeFarmer?.bio || '',
    acreage: activeFarmer?.acreage || '',
  });
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState('');

  const [newHarvest, setNewHarvest] = useState({
    name: '',
    category: 'Delta Rice & Millets',
    unit: '5 kg Bag',
    retailPrice: 460,
    bulkPrice: 395,
    marketPrice: 660,
    stock: 40,
    tags: 'Cauvery Delta, Zero Middleware',
    harvestDate: '',
    description: 'Sample listing description. Update with accurate harvest and handling details.',
  });
  const [harvestAdded, setHarvestAdded] = useState(false);
  const [harvestError, setHarvestError] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imageError, setImageError] = useState('');

  // Tamil Nadu Farmer Direct Income Estimator
  const [calcQtyKg, setCalcQtyKg] = useState(500);
  const [calcPricePerKg, setCalcPricePerKg] = useState(96);

  const grossUrbanValue = calcQtyKg * calcPricePerKg;

  const [editingPriceId, setEditingPriceId] = useState(null);
  const [priceDraft, setPriceDraft] = useState({ retail: 0, bulk: 0, stock: 0 });

  const farmerListings = listings.filter((l) => l.farmerId === activeFarmer?.id);

  const handleSelectFarmerChange = (id) => {
    setSelectedFarmerId(id);
    const f = farmers.find((item) => item.id === id);
    if (f) {
      setProfileForm({
        name: f.name,
        district: f.district,
        bio: f.bio,
        acreage: f.acreage,
      });
    }
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfileError('');
    if (!activeFarmer || !canManageListings) {
      setProfileError('Choose the Farmer demo profile before editing farm details.');
      return;
    }
    updateFarmerProfile(activeFarmer.id, profileForm);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const handlePublishHarvest = async (e) => {
    e.preventDefault();
    setHarvestError('');
    if (!canManageListings) {
      setHarvestError('Select the Farmer demo profile to manage its sample listings.');
      return;
    }

    const retailPrice = validatePositiveNumber(newHarvest.retailPrice);
    const bulkPrice = validatePositiveNumber(newHarvest.bulkPrice);
    const marketPrice = validatePositiveNumber(newHarvest.marketPrice);
    const stock = validatePositiveNumber(newHarvest.stock, 0, 100000);
    if (!newHarvest.name.trim() || !retailPrice || !bulkPrice || !marketPrice || stock === null) {
      setHarvestError('Enter a product name and valid non-negative prices and stock.');
      return;
    }

    let image;
    if (imageFile) {
      const validation = validateImageFile(imageFile);
      if (!validation.ok) {
        setImageError(validation.error);
        return;
      }
      let upload;
      try {
        upload = await uploadProductImage(imageFile);
      } catch (error) {
        setImageError(error instanceof Error ? error.message : 'Image upload failed.');
        return;
      }
      if (upload.error || !upload.url) {
        setImageError(upload.error || 'Image upload did not return a URL.');
        return;
      }
      image = upload.url;
    }

    const imageByCat = newHarvest.category === 'Fresh Vegetables'
      ? '/images/produce-vegetables.svg'
      : newHarvest.category === 'Orchards & Bananas'
      ? '/images/produce-orchard-fruits.svg'
      : newHarvest.category === 'GI Spices & Jaggery'
      ? '/images/produce-turmeric-spices.jpg'
      : newHarvest.category === 'Oils & Forest Honey'
      ? '/images/produce-jaggery-honey.jpg'
      : '/images/produce-grains-fruits.jpg';

    addHarvestListing({
      name: newHarvest.name.trim(),
      category: newHarvest.category,
      farmerId: activeFarmer.id,
      unit: newHarvest.unit.trim() || '1 kg Pack',
      retailPrice,
      farmGatePrice: retailPrice,
      bulkPrice,
      marketPrice,
      bulkMinQty: 5,
      minOrderQty: 1,
      stock,
      originDistrict: activeFarmer.district,
      harvestDate: newHarvest.harvestDate || undefined,
      image: image || imageByCat,
      tags: newHarvest.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      description: newHarvest.description.trim(),
    });

    setNewHarvest((prev) => ({ ...prev, name: '', harvestDate: '' }));
    setImageFile(null);
    setImageError('');
    setHarvestAdded(true);
    setTimeout(() => setHarvestAdded(false), 2200);
  };

  const startEditing = (item) => {
    setEditingPriceId(item.id);
    setPriceDraft({
      retail: item.retailPrice,
      bulk: item.bulkPrice,
      stock: item.stock,
    });
  };

  const savePriceEdit = (id) => {
    const retailPrice = validatePositiveNumber(priceDraft.retail);
    const bulkPrice = validatePositiveNumber(priceDraft.bulk);
    const stock = validatePositiveNumber(priceDraft.stock, 0, 100000);
    if (retailPrice === null || bulkPrice === null || stock === null) {
      setHarvestError('Enter valid non-negative price and stock values.');
      return;
    }
    updateListing(id, { retailPrice, bulkPrice, stock });
    setEditingPriceId(null);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Portal Header */}
      <div className="flex flex-col gap-4 rounded-3xl border border-[#D9D2C4] bg-[#13291E] p-6 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-200">
            <Sprout className="h-3.5 w-3.5" />
            Tamil Nadu Uzhavar Studio • உழவர் போர்டல்
          </span>
          <h2 className="mt-2 font-serif text-3xl text-white sm:text-4xl">
            Manage sample farm profile & listings
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-emerald-100/80">
            Demo dashboard for product and profile workflows. No GPS, payouts,
            verified identities, or real transactions are connected.
          </p>
        </div>

        <div className="flex w-full min-w-0 flex-col gap-2 sm:w-64 sm:shrink-0 sm:items-end">
          <label className="text-[11px] font-bold uppercase tracking-wider text-emerald-200/80">
            Managing Collective
          </label>
          <select
            value={selectedFarmerId}
            onChange={(e) => handleSelectFarmerChange(e.target.value)}
            className="w-full min-w-0 max-w-full rounded-xl border border-white/20 bg-[#1B3A2B] px-4 py-2.5 text-sm font-semibold text-white focus:outline-none"
          >
            {farmers.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.regionName})
              </option>
            ))}
          </select>
          {user?.role !== 'farmer' && (
            <button
              onClick={onOpenAuth}
              className="text-xs font-semibold text-amber-300 hover:underline"
            >
              Switch to Farmer Demo Profile →
            </button>
          )}
        </div>
      </div>

      {!canManageListings && (
        <p role="status" className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          Read-only preview. Select the Farmer demo profile in the account menu
          to try local sample listing edits.
        </p>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Farmer Profile Geo-Editor */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-3xl border border-[#E2DDD0] bg-white p-6 shadow-xs lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#14281D]">
              Sample farmer profile & district
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F2EB] px-2.5 py-1 text-[11px] font-bold text-[#1F4E37]">
              <MapPin className="h-3 w-3" />
              {activeFarmer?.regionName}
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {profileError && (
              <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{profileError}</p>
            )}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                Collective / Farm Name
              </label>
              <input
                type="text"
                disabled={!canManageListings}
                value={profileForm.name}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, name: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3.5 py-2.5 text-sm font-medium text-[#14281D] focus:border-[#1F4E37] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                  District
                </label>
                <input
                  type="text"
                  disabled={!canManageListings}
                  value={profileForm.district}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, district: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3.5 py-2.5 text-sm font-semibold text-[#14281D] focus:border-[#1F4E37] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                  Cultivated Acreage
                </label>
                <input
                  type="text"
                  disabled={!canManageListings}
                  value={profileForm.acreage}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, acreage: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3.5 py-2.5 text-sm font-medium text-[#14281D] focus:border-[#1F4E37] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                Farm Story & Cultivation Method
              </label>
              <textarea
                rows={3}
                disabled={!canManageListings}
                value={profileForm.bio}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, bio: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#14281D] focus:border-[#1F4E37] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={!canManageListings}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1F4E37] py-3 text-sm font-bold text-white transition hover:bg-[#173B29]"
            >
              {profileSaved ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Sample profile updated
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Farm Profile
                </>
              )}
            </button>
          </div>
        </form>

        {/* Right: Publish New Harvest Listing */}
        <form
          onSubmit={handlePublishHarvest}
          className="rounded-3xl border border-[#E2DDD0] bg-white p-6 shadow-xs lg:col-span-7"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#14281D]">
              Publish Direct Harvest Listing
            </h3>
            <span className="text-xs font-semibold text-[#5B685E]">
              Local demo catalog only
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {harvestError && (
              <p role="alert" className="sm:col-span-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {harvestError}
              </p>
            )}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                Harvest / Crop Title
              </label>
              <input
                type="text"
                required
                disabled={!canManageListings}
                placeholder="e.g., Fresh Kaveri Ponni Rice or Organic Red Lady Papaya"
                value={newHarvest.name}
                onChange={(e) =>
                  setNewHarvest((p) => ({ ...p, name: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#14281D] focus:border-[#1F4E37] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                Product photo (JPG, PNG, or WebP; up to 2 MB)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={!canManageListings}
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  const result = file ? validateImageFile(file) : { ok: true };
                  setImageError(result.ok ? '' : result.error);
                  setImageFile(result.ok ? file : null);
                }}
                className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3.5 py-2 text-sm"
              />
              {imageError && <p role="alert" className="mt-1 text-xs font-semibold text-red-700">{imageError}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                Category
              </label>
              <select
                disabled={!canManageListings}
                value={newHarvest.category}
                onChange={(e) =>
                  setNewHarvest((p) => ({ ...p, category: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3.5 py-2.5 text-sm font-medium text-[#14281D] focus:border-[#1F4E37] focus:outline-none"
              >
                {CATEGORIES.filter((c) => c !== 'All Harvests').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                Pack Unit
              </label>
              <input
                type="text"
                disabled={!canManageListings}
                value={newHarvest.unit}
                onChange={(e) =>
                  setNewHarvest((p) => ({ ...p, unit: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#14281D] focus:border-[#1F4E37] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                Harvest Date
              </label>
              <input
                type="date"
                disabled={!canManageListings}
                value={newHarvest.harvestDate}
                onChange={(e) =>
                  setNewHarvest((p) => ({ ...p, harvestDate: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 sm:col-span-2">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5B685E]">
                  Direct Price (₹)
                </label>
                <input
                  type="number"
                  min="10"
                  disabled={!canManageListings}
                  value={newHarvest.retailPrice}
                  onChange={(e) =>
                    setNewHarvest((p) => ({ ...p, retailPrice: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3 py-2 font-mono text-sm font-bold text-[#1F4E37]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5B685E]">
                  Bulk B2B (₹)
                </label>
                <input
                  type="number"
                  min="10"
                  disabled={!canManageListings}
                  value={newHarvest.bulkPrice}
                  onChange={(e) =>
                    setNewHarvest((p) => ({ ...p, bulkPrice: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3 py-2 font-mono text-sm font-bold text-[#14281D]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5B685E]">
                  Sample Market Ref (₹)
                </label>
                <input
                  type="number"
                  min="10"
                  disabled={!canManageListings}
                  value={newHarvest.marketPrice}
                  onChange={(e) =>
                    setNewHarvest((p) => ({ ...p, marketPrice: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3 py-2 font-mono text-sm text-[#6A786E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                Available Stock (Lots)
              </label>
              <input
                type="number"
                min="0"
                disabled={!canManageListings}
                value={newHarvest.stock}
                onChange={(e) =>
                  setNewHarvest((p) => ({ ...p, stock: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3.5 py-2.5 font-mono text-sm font-semibold text-[#14281D]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                Tags (comma separated)
              </label>
              <input
                type="text"
                disabled={!canManageListings}
                value={newHarvest.tags}
                onChange={(e) =>
                  setNewHarvest((p) => ({ ...p, tags: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#14281D]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                Product Description
              </label>
              <textarea
                rows={2}
                disabled={!canManageListings}
                value={newHarvest.description}
                onChange={(e) =>
                  setNewHarvest((p) => ({ ...p, description: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!canManageListings}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#D96B27] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#B8571B] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {harvestAdded ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Added to this browser's demo catalog
              </>
            ) : (
              <>
                <PlusCircle className="h-4 w-4" />
                Publish Harvest to Catalog
              </>
            )}
          </button>
        </form>
      </div>

      {/* Illustrative harvest value calculator */}
      <div className="mt-8 rounded-3xl border border-[#D4E2D7] bg-gradient-to-r from-[#EFF6F1] to-[#FAF8F4] p-6 shadow-xs sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1F4E37]">
              <Calculator className="h-4 w-4" />
              Illustrative gross-value calculator
            </div>
            <h3 className="mt-1 font-serif text-2xl text-[#14281D] sm:text-3xl">
              Estimate a sample harvest's gross value
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#46564B]">
              This multiplies your entered volume and price only. It does not
              estimate fees, earnings, market prices, or actual farmer payouts.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="flex justify-between text-xs font-bold text-[#14281D]">
                  <span>Harvest Volume</span>
                  <span className="font-mono text-[#1F4E37]">{calcQtyKg} kg</span>
                </label>
                <input
                  type="range"
                  min="50"
                  max="2000"
                  step="50"
                  value={calcQtyKg}
                  onChange={(e) => setCalcQtyKg(Number(e.target.value))}
                  className="mt-2 w-full accent-[#1F4E37]"
                />
              </div>
              <div>
                <label className="flex justify-between text-xs font-bold text-[#14281D]">
                  <span>Direct Price / kg</span>
                  <span className="font-mono text-[#1F4E37]">₹{calcPricePerKg}/kg</span>
                </label>
                <input
                  type="range"
                  min="25"
                  max="400"
                  step="5"
                  value={calcPricePerKg}
                  onChange={(e) => setCalcPricePerKg(Number(e.target.value))}
                  className="mt-2 w-full accent-[#D96B27]"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#1F4E37]/30 bg-[#1F4E37] p-5 text-white shadow-sm lg:min-w-64">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
              Illustrative gross value
            </p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-white">
              ₹{grossUrbanValue.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-xs text-emerald-100">
              {calcQtyKg} kg × ₹{calcPricePerKg}/kg
            </p>
          </div>
        </div>
      </div>

      {/* Sample price & inventory table */}
      <div className="mt-8 overflow-hidden rounded-3xl border border-[#E2DDD0] bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE0] px-6 py-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#1F4E37]" />
            <h3 className="text-base font-bold text-[#14281D]">
              {activeFarmer?.name} — Active Price & Stock Ledger
            </h3>
          </div>
          <span className="text-xs text-[#5B685E]">
            {farmerListings.length} sample listings
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F4] text-[11px] font-bold uppercase tracking-wider text-[#5B685E]">
              <tr>
                <th className="px-6 py-3">Produce Lot</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Direct Price</th>
                <th className="px-4 py-3">Bulk Tier</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE0]">
              {farmerListings.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-[#5B685E]">
                    No sample listings for this profile yet.
                  </td>
                </tr>
              )}
              {farmerListings.map((item) => {
                const isEditing = editingPriceId === item.id;
                return (
                  <tr key={item.id} className="hover:bg-[#FCFBF8]">
                    <td className="px-6 py-3.5 font-bold text-[#14281D]">
                      {item.name}
                      <span className="block text-xs font-normal text-[#66756A]">
                        {item.unit} • {item.harvestedAgo}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-[#425247]">
                      {item.category}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-[#1F4E37]">
                      {isEditing ? (
                        <input
                          type="number"
                          value={priceDraft.retail}
                          onChange={(e) =>
                            setPriceDraft((d) => ({ ...d, retail: e.target.value }))
                          }
                          className="w-20 rounded-lg border border-[#1F4E37] px-2 py-1 text-xs"
                        />
                      ) : (
                        `₹${item.retailPrice}`
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[#14281D]">
                      {isEditing ? (
                        <input
                          type="number"
                          value={priceDraft.bulk}
                          onChange={(e) =>
                            setPriceDraft((d) => ({ ...d, bulk: e.target.value }))
                          }
                          className="w-20 rounded-lg border border-[#1F4E37] px-2 py-1 text-xs"
                        />
                      ) : (
                        `₹${item.bulkPrice}`
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono">
                      {isEditing ? (
                        <input
                          type="number"
                          value={priceDraft.stock}
                          onChange={(e) =>
                            setPriceDraft((d) => ({ ...d, stock: e.target.value }))
                          }
                          className="w-16 rounded-lg border border-[#1F4E37] px-2 py-1 text-xs"
                        />
                      ) : (
                        item.stock
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      {isEditing ? (
                        <button
                          onClick={() => savePriceEdit(item.id)}
                          disabled={!canManageListings}
                          className="rounded-full bg-[#1F4E37] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Save
                        </button>
                      ) : (
                        <button
                          onClick={() => startEditing(item)}
                          disabled={!canManageListings}
                          className="inline-flex items-center gap-1 rounded-full border border-[#D7D0C3] px-3 py-1.5 text-xs font-semibold text-[#14281D] hover:bg-[#F3EFE6]"
                        >
                          <Edit3 className="h-3 w-3" />
                          Update
                        </button>
                      )}
                      {canManageListings && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Remove "${item.name}" from this local demo catalog?`)) {
                              deleteListing(item.id);
                            }
                          }}
                          className="ml-1 rounded-full border border-red-200 p-2 text-red-700 hover:bg-red-50"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
