import {
  CheckCircle2,
  Heart,
  MapPin,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { TN_DISTRICTS } from '../data/mockMarketplace';
import {
  isValidPhone,
  isValidPincode,
  sanitizeText,
} from '../utils/validation';

export default function ConsumerHubModal({
  isOpen,
  onClose,
  onSwitchProfile,
  initialTab = 'profile',
}) {
  const {
    user,
    addresses,
    addAddress,
    removeAddress,
    setDefaultAddress,
    wishlist,
    listings,
    toggleWishlist,
    addToCart,
    orders,
  } = useMarketplace();

  const [tab, setTab] = useState(initialTab);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    recipientName: user?.name?.replace(' (Demo)', '') || 'Iniyal',
    phone: '',
    line1: '123 ABC',
    city: 'Mannargudi',
    district: 'Thiruvarur',
    pincode: '614001',
  });
  const [addrError, setAddrError] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const wishlistProducts = listings.filter((item) => wishlist.includes(item.id));

  const handleSaveAddress = (e) => {
    e.preventDefault();
    setAddrError('');
    const recipientName = sanitizeText(addrForm.recipientName, 80);
    const line1 = sanitizeText(addrForm.line1, 160);
    const city = sanitizeText(addrForm.city, 60);

    if (recipientName.length < 2) {
      setAddrError('Please enter recipient name.');
      return;
    }
    if (!isValidPhone(addrForm.phone)) {
      setAddrError('Enter a valid 11-digit mobile number.');
      return;
    }
    if (line1.length < 5 || !city) {
      setAddrError('Enter a complete street address and city.');
      return;
    }
    if (!isValidPincode(addrForm.pincode)) {
      setAddrError('Enter a valid Tamil Nadu 6-digit pincode (starts with 6).');
      return;
    }

    addAddress({
      label: sanitizeText(addrForm.label, 30) || 'Home',
      recipientName,
      phone: addrForm.phone.trim(),
      line1,
      city,
      district: addrForm.district,
      pincode: addrForm.pincode.trim(),
      isDefault: true,
    });
    setAddrForm((prev) => ({ ...prev, line1: '', phone: '' }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Consumer Account Hub"
    >
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#DFD8C8] bg-[#FAF8F4] p-6 shadow-2xl sm:p-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD6C8] bg-white text-[#14281D] hover:bg-[#F3EFE6]"
          aria-label="Close consumer hub"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1F4E37]">
          <User className="h-4 w-4" />
          Consumer Account, Wishlist & Order Tracking
        </div>
        <h3 className="mt-1 font-serif text-3xl text-[#14281D]">
          {user ? user.name : 'Guest Buyer Profile'}
        </h3>
        <button
          type="button"
          onClick={onSwitchProfile}
          className="mt-2 text-xs font-bold text-[#1F4E37] underline underline-offset-2"
        >
          Switch demo profile
        </button>

        {/* Sub-tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-b border-[#E3DDD0] pb-3">
          {[
            { id: 'profile', label: 'Profile & Addresses' },
            { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})` },
            { id: 'orders', label: `Order Tracking (${orders.length})` },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                tab === item.id
                  ? 'bg-[#1F4E37] text-white'
                  : 'border border-[#DDD6C8] bg-white text-[#425247]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Profile & Addresses */}
        {tab === 'profile' && (
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h4 className="text-sm font-bold text-[#14281D]">
                Saved Tamil Nadu Delivery Addresses
              </h4>
              <div className="mt-3 space-y-3">
                {addresses.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-[#D4CCB9] bg-white p-4 text-xs text-[#5B685E]">
                    No saved addresses yet. Add one using the form.
                  </p>
                ) : (
                  addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`rounded-2xl border p-4 text-xs ${
                        addr.isDefault
                          ? 'border-[#1F4E37] bg-[#EFF6F1]'
                          : 'border-[#E2DDD0] bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#14281D]">
                          {addr.label} • {addr.recipientName}
                        </span>
                        <div className="flex items-center gap-2">
                          {addr.isDefault ? (
                            <span className="rounded-full bg-[#1F4E37] px-2 py-0.5 text-[10px] font-bold text-white">
                              Default
                            </span>
                          ) : (
                            <button
                              onClick={() => setDefaultAddress(addr.id)}
                              className="font-bold text-[#1F4E37] hover:underline"
                            >
                              Set Default
                            </button>
                          )}
                          <button
                            onClick={() => removeAddress(addr.id)}
                            className="text-[#8A948D] hover:text-red-600"
                            aria-label="Delete address"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1 text-[#425247]">
                        {addr.line1}, {addr.city}, {addr.district} - {addr.pincode}
                      </p>
                      <p className="mt-0.5 font-mono text-[#5B685E]">
                        Ph: {addr.phone}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <form
              onSubmit={handleSaveAddress}
              className="rounded-2xl border border-[#E2DDD0] bg-white p-4"
            >
              <h4 className="flex items-center gap-1.5 text-sm font-bold text-[#14281D]">
                <Plus className="h-4 w-4 text-[#1F4E37]" />
                Add Delivery Address
              </h4>
              {addrError && (
                <p className="mt-2 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                  {addrError}
                </p>
              )}
              <div className="mt-3 space-y-2.5 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Label (Home/Shop)"
                    value={addrForm.label}
                    onChange={(e) =>
                      setAddrForm((a) => ({ ...a, label: e.target.value }))
                    }
                    className="rounded-xl border border-[#D7D0C3] px-3 py-2"
                  />
                  <input
                    type="text"
                    placeholder="Recipient Name"
                    value={addrForm.recipientName}
                    onChange={(e) =>
                      setAddrForm((a) => ({ ...a, recipientName: e.target.value }))
                    }
                    className="rounded-xl border border-[#D7D0C3] px-3 py-2"
                  />
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={11}
                  placeholder="11-digit Mobile Number"
                  value={addrForm.phone}
                  onChange={(e) =>
                    setAddrForm((a) => ({ ...a, phone: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#D7D0C3] px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="Door No, Street, Area"
                  value={addrForm.line1}
                  onChange={(e) =>
                    setAddrForm((a) => ({ ...a, line1: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#D7D0C3] px-3 py-2"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="City"
                    value={addrForm.city}
                    onChange={(e) =>
                      setAddrForm((a) => ({ ...a, city: e.target.value }))
                    }
                    className="rounded-xl border border-[#D7D0C3] px-3 py-2"
                  />
                  <select
                    value={addrForm.district}
                    onChange={(e) =>
                      setAddrForm((a) => ({ ...a, district: e.target.value }))
                    }
                    className="rounded-xl border border-[#D7D0C3] px-2 py-2"
                  >
                    {TN_DISTRICTS.filter((d) => d !== 'All Districts').map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="614001"
                    value={addrForm.pincode}
                    onChange={(e) =>
                      setAddrForm((a) => ({ ...a, pincode: e.target.value }))
                    }
                    className="rounded-xl border border-[#D7D0C3] px-3 py-2 font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#1F4E37] py-2.5 text-xs font-bold text-white hover:bg-[#173B29]"
                >
                  Save Address
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tab 2: Wishlist */}
        {tab === 'wishlist' && (
          <div className="mt-5">
            {wishlistProducts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D4CCB9] bg-white p-8 text-center text-sm text-[#5B685E]">
                <Heart className="mx-auto h-8 w-8 text-[#B8B0A0]" />
                <p className="mt-2 font-bold text-[#14281D]">
                  Your wishlist is empty
                </p>
                <p className="mt-1 text-xs">
                  Tap the heart icon on any farm listing to save it here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {wishlistProducts.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2DDD0] bg-white p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-14 w-14 rounded-xl object-cover"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#14281D]">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#5B685E]">
                          {item.unit} • ₹{item.retailPrice}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => addToCart(item.id, 1)}
                        className="rounded-full bg-[#1F4E37] p-2 text-white"
                        title="Add to cart"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => toggleWishlist(item.id)}
                        className="rounded-full border border-[#DDD6C8] p-2 text-rose-600"
                        title="Remove from wishlist"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Order Tracking */}
        {tab === 'orders' && (
          <div className="mt-5 space-y-3">
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D4CCB9] bg-white p-8 text-center text-sm text-[#5B685E]">
                No demo orders saved yet. Use the cart demo to create a local
                example; live delivery tracking is not connected.
              </div>
            ) : (
              orders.map((order) => {
                const steps = [
                  'Pending',
                  'Confirmed',
                  'Packing at Farm',
                  'Dispatched',
                  'Delivered',
                ];
                const currentIdx = Math.max(0, steps.indexOf(order.status));
                return (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-[#E2DDD0] bg-white p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-sm font-extrabold text-[#14281D]">
                          {order.id}
                        </span>
                        {order.isDemoOrder && (
                          <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                            Demo Order
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F2EB] px-3 py-1 text-xs font-bold text-[#1F4E37]">
                        <Truck className="h-3.5 w-3.5" />
                        {order.status}
                      </span>
                    </div>

                    {/* Visual Order Tracking Progress */}
                    <div className="mt-3 grid grid-cols-5 gap-1">
                      {steps.map((s, idx) => (
                        <div key={s} className="text-center">
                          <div
                            className={`h-1.5 rounded-full ${
                              idx <= currentIdx ? 'bg-[#1F4E37]' : 'bg-[#E5E0D5]'
                            }`}
                          />
                          <span className="mt-1 block text-[9px] font-semibold text-[#5B685E]">
                            {s}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap justify-between border-t border-[#EFEAE0] pt-2.5 text-xs text-[#5B685E]">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#1F4E37]" />
                        {order.address}
                      </span>
                      <span className="flex items-center gap-1 font-mono font-bold text-[#14281D]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#1F4E37]" />₹
                        {order.subtotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
