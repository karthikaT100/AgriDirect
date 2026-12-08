import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { getCopy, getLocalizedFarmerName, getLocalizedProductText } from '../data/translations';
import LocalizedText from './LocalizedText';

export default function CartDrawer({ isOpen, onClose, onViewOrders }) {
  const {
    user,
    listings,
    cartDetails,
    updateCartQty,
    removeFromCart,
    clearCart,
    placeOrder,
    langMode,
  } = useMarketplace();
  const t = getCopy(langMode);

  const [step, setStep] = useState('cart'); // cart | delivery | payment | confirmed
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [checkoutError, setCheckoutError] = useState('');
  const stepTitleKey = {
    cart: 'cartStep',
    delivery: 'deliveryStep',
    payment: 'paymentStep',
    confirmed: 'orderSaved',
  }[step];
  const [form, setForm] = useState({
    address: '',
    hub: 'demo',
    paymentMethod: 'Demo order request — no payment processed',
    notes: '',
  });

  if (!isOpen) return null;

  const handleClose = () => {
    setStep('cart');
    setCheckoutError('');
    onClose();
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    setCheckoutError('');
    const result = placeOrder(form);
    if (result.ok) {
      setConfirmedOrder(result.order);
      setStep('confirmed');
    } else {
      setCheckoutError(result.error);
    }
  };

  const getLocalizedError = (error) => {
    if (error === 'Cart is empty.') {
      return { primary: t.errorCartEmpty, secondary: t.secondary?.errorCartEmpty };
    }
    if (error === 'Please provide a complete delivery address.') {
      return { primary: t.errorAddress, secondary: t.secondary?.errorAddress };
    }
    if (error.includes('browser storage')) {
      return { primary: t.errorStorage, secondary: t.secondary?.errorStorage };
    }

    const minQty = error.match(/^(.+) requires a minimum order of (\d+)\.$/);
    if (minQty) {
      const product = listings.find((item) => item.name === minQty[1]);
      const name = product
        ? getLocalizedProductText(product, langMode).name
        : minQty[1];
      const secondaryName = product
        ? getLocalizedProductText(product, 'ta').name
        : minQty[1];
      return {
        primary: `${name} ${t.errorMinQty} ${minQty[2]}.`,
        secondary: t.secondary
          ? `${secondaryName} ${t.secondary.errorMinQty} ${minQty[2]}.`
          : null,
      };
    }

    const stock = error.match(/^Only (\d+) units available for (.+)\.$/);
    if (stock) {
      const product = listings.find((item) => item.name === stock[2]);
      const name = product
        ? getLocalizedProductText(product, langMode).name
        : stock[2];
      const secondaryName = product
        ? getLocalizedProductText(product, 'ta').name
        : stock[2];
      return {
        primary: `${t.errorStock} ${stock[1]} ${t.errorStockSuffix} ${name}.`,
        secondary: t.secondary
          ? `${t.secondary.errorStock} ${stock[1]} ${t.secondary.errorStockSuffix} ${secondaryName}.`
          : null,
      };
    }

    return { primary: error, secondary: null };
  };
  const localizedCheckoutError = checkoutError
    ? getLocalizedError(checkoutError)
    : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.cartTitle}
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
    >
      <div className="flex h-full w-full max-w-lg flex-col bg-[#FAF8F4] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E3DDD0] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F4E37] text-white">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#14281D]">
                <LocalizedText
                  primary={t[stepTitleKey]}
                  secondary={t.secondary?.[stepTitleKey]}
                />
              </h3>
              <p className="text-[11px] font-medium text-[#5B685E]">
                <LocalizedText primary={t.cartNotice} secondary={t.secondary?.cartNotice} />
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD6C8] text-[#14281D] hover:bg-[#F3EFE6]"
            aria-label={`${t.close} ${t.cartTitle}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Pipeline Stepper */}
        {step !== 'confirmed' && cartDetails.items.length > 0 && (
          <div className="grid grid-cols-3 border-b border-[#EAE4D7] bg-[#F5F1E8] px-6 py-2.5 text-[11px] font-bold">
            <span className={step === 'cart' ? 'text-[#1F4E37]' : 'text-[#738077]'}>
              <LocalizedText
                primary={`1. ${t.cart} (${cartDetails.totalItems})`}
                secondary={t.secondary ? `1. ${t.secondary.cart} (${cartDetails.totalItems})` : null}
              />
            </span>
            <span
              className={`text-center ${
                step === 'delivery' ? 'text-[#1F4E37]' : 'text-[#738077]'
              }`}
            >
              <LocalizedText primary={t.cartStepAddress} secondary={t.secondary?.cartStepAddress} />
            </span>
            <span
              className={`text-right ${
                step === 'payment' ? 'text-[#1F4E37]' : 'text-[#738077]'
              }`}
            >
              <LocalizedText primary={t.cartStepReview} secondary={t.secondary?.cartStepReview} />
            </span>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="rounded-3xl border border-[#C8DEC9] bg-white p-6 text-center shadow-xs">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F2EB] text-[#1F4E37]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h4 className="mt-4 font-serif text-3xl text-[#14281D]">
                <LocalizedText primary={t.orderSaved} secondary={t.secondary?.orderSaved} />
              </h4>
              <p className="mt-1 text-sm text-[#56665B]">
                Order <span className="font-mono font-bold text-[#14281D]">{confirmedOrder.id}</span>{' '}
                <LocalizedText primary={t.orderSavedDesc} secondary={t.secondary?.orderSavedDesc} />
              </p>

              <div className="mt-5 space-y-2 rounded-2xl bg-[#FAF8F4] p-4 text-left text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5B685E]"><LocalizedText primary={t.deliveryPreference} secondary={t.secondary?.deliveryPreference} /></span>
                  <span className="font-bold text-[#14281D]"><LocalizedText primary={t.demoPreference} secondary={t.secondary?.demoPreference} /></span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B685E]"><LocalizedText primary={t.settlement} secondary={t.secondary?.settlement} /></span>
                  <span className="font-bold text-[#14281D]"><LocalizedText primary={t.noPayment} secondary={t.secondary?.noPayment} /></span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B685E]"><LocalizedText primary={t.orderTotal} secondary={t.secondary?.orderTotal} /></span>
                  <span className="font-mono font-extrabold text-[#1F4E37]">
                    ₹{confirmedOrder.subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-[#D96B27]">
                  <span className="font-semibold"><LocalizedText primary={t.savingsTotal} secondary={t.secondary?.savingsTotal} /></span>
                  <span className="font-mono font-bold">
                    ₹{confirmedOrder.savings.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => {
                    handleClose();
                    onViewOrders();
                  }}
                  className="flex-1 rounded-full bg-[#1F4E37] py-3 text-sm font-bold text-white"
                >
                  <LocalizedText primary={t.trackOrders} secondary={t.secondary?.trackOrders} />
                </button>
                <button
                  onClick={handleClose}
                  className="rounded-full border border-[#D4CCB9] px-5 py-3 text-sm font-bold text-[#14281D]"
                >
                  <LocalizedText primary={t.done} secondary={t.secondary?.done} />
                </button>
              </div>
            </div>
          ) : cartDetails.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EFECE3] text-[#5B685E]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h4 className="mt-4 font-serif text-2xl text-[#14281D]">
                <LocalizedText primary={t.cartEmptyTitle} secondary={t.secondary?.cartEmptyTitle} />
              </h4>
              <p className="mt-1 max-w-xs text-sm text-[#5B685E]">
                <LocalizedText primary={t.cartEmptyDesc} secondary={t.secondary?.cartEmptyDesc} />
              </p>
              <button
                onClick={handleClose}
                className="mt-6 rounded-full bg-[#1F4E37] px-6 py-2.5 text-sm font-bold text-white"
              >
                <LocalizedText primary={t.continueShopping} secondary={t.secondary?.continueShopping} />
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {cartDetails.items.map((item) => (
                <div
                  key={item.product.id}
                  className="flex gap-3.5 rounded-2xl border border-[#E2DDD0] bg-white p-3.5 shadow-2xs"
                >
                  <img
                    src={item.product.image}
                    alt={getLocalizedProductText(item.product, langMode).name}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-[#14281D]">
                          <LocalizedText
                            primary={getLocalizedProductText(item.product, langMode).name}
                            secondary={getLocalizedProductText(item.product, langMode).secondaryName}
                          />
                        </h4>
                        <p className="text-[11px] text-[#5B685E]">
                          <LocalizedText
                            primary={getLocalizedFarmerName(item.farmer || {}, langMode).name}
                            secondary={getLocalizedFarmerName(item.farmer || {}, langMode).secondaryName}
                          />{' '}• {item.product.unit}
                        </p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-[#8A948D] hover:text-red-600"
                        aria-label={t.removeItem}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-full border border-[#DDD6C8] bg-[#FAF8F4] p-0.5">
                        <button
                          onClick={() =>
                            updateCartQty(item.product.id, item.qty - 1)
                          }
                          aria-label={t.decreaseQuantity}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#14281D]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-5 text-center font-mono text-xs font-bold">
                          {item.qty}
                        </span>
                        <button
                          onClick={() =>
                            updateCartQty(item.product.id, item.qty + 1)
                          }
                          aria-label={t.increaseQuantity}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1F4E37] text-white"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="font-mono text-sm font-extrabold text-[#14281D]">
                          ₹{item.lineTotal.toLocaleString('en-IN')}
                        </span>
                        {item.isBulkApplied && (
                          <span className="ml-1.5 rounded bg-[#E8F2EB] px-1.5 py-0.5 text-[10px] font-bold text-[#1F4E37]">
                            <LocalizedText primary={t.bulkMode} secondary={t.secondary?.bulkMode} />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <button
                onClick={clearCart}
                className="text-xs font-semibold text-[#758279] hover:text-red-600"
              >
                <LocalizedText primary={t.clearCart} secondary={t.secondary?.clearCart} />
              </button>
            </div>
          ) : step === 'delivery' ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#D4E2D7] bg-[#EFF6F1] p-4 text-xs text-[#1F4E37]">
                <p className="flex items-center gap-1.5 font-bold">
                  <Truck className="h-4 w-4" />
                  <LocalizedText primary={t.deliveryOptions} secondary={t.secondary?.deliveryOptions} />
                </p>
                <p className="mt-1 text-[#3D5C4A]">
                  <LocalizedText primary={t.deliveryOptionsDesc} secondary={t.secondary?.deliveryOptionsDesc} />
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                  <LocalizedText primary={t.recipientName} secondary={t.secondary?.recipientName} />
                </label>
                <input
                  type="text"
                  readOnly
                  value={user?.name || t.guestConsumer}
                  className="mt-1.5 w-full rounded-xl border border-[#E2DDD0] bg-[#F3EFE6] px-3.5 py-2.5 text-sm font-semibold text-[#14281D]"
                />
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                  <LocalizedText primary={t.deliveryAddress} secondary={t.secondary?.deliveryAddress} />
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  value={form.address}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, address: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-white px-3.5 py-2.5 text-sm text-[#14281D]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                  <LocalizedText primary={t.deliveryPreferenceLabel} secondary={t.secondary?.deliveryPreferenceLabel} />
                </label>
                <select
                  value={form.hub}
                  onChange={(e) => setForm((f) => ({ ...f, hub: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-white px-3.5 py-2.5 text-sm font-medium text-[#14281D]"
                >
                  <option value="demo">
                    {t.secondary?.demoPreference
                      ? `${t.demoPreference} · ${t.secondary.demoPreference}`
                      : t.demoPreference}
                  </option>
                </select>
              </div>
            </div>
          ) : (
            <form id="checkout-payment-form" onSubmit={handlePlaceOrder} className="space-y-4">
              <div className="rounded-2xl border border-[#E2DDD0] bg-white p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                  <CreditCard className="h-3.5 w-3.5 text-[#1F4E37]" />
                  <LocalizedText primary={t.checkoutReview} secondary={t.secondary?.checkoutReview} />
                </p>

                <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-900">
                  <LocalizedText primary={t.paymentNotConfigured} secondary={t.secondary?.paymentNotConfigured} />
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B685E]">
                  <LocalizedText primary={t.orderNotes} secondary={t.secondary?.orderNotes} />
                </label>
                <input
                  type="text"
                  placeholder={t.secondary?.orderNotesPlaceholder
                    ? `${t.orderNotesPlaceholder} · ${t.secondary.orderNotesPlaceholder}`
                    : t.orderNotesPlaceholder}
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#D7D0C3] bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex items-start gap-2 rounded-2xl border border-[#E2DDD0] bg-white p-3.5 text-xs text-[#56665B]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1F4E37]" />
                <span>
                  <LocalizedText primary={t.localOrderNotice} secondary={t.secondary?.localOrderNotice} />
                </span>
              </div>
              {checkoutError && (
                <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
                  <LocalizedText
                    primary={localizedCheckoutError.primary}
                    secondary={localizedCheckoutError.secondary}
                  />
                </p>
              )}
            </form>
          )}
        </div>

        {/* Footer Summary & Navigation */}
        {step !== 'confirmed' && cartDetails.items.length > 0 && (
          <div className="border-t border-[#E3DDD0] bg-white p-6">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5B685E]">
                <span><LocalizedText primary={t.marketTotal} secondary={t.secondary?.marketTotal} /></span>
                <span className="font-mono line-through">
                  ₹{cartDetails.marketTotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-[#D96B27]">
                <span><LocalizedText primary={t.savingsTotal} secondary={t.secondary?.savingsTotal} /></span>
                <span className="font-mono">
                  -₹{cartDetails.totalSavings.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EFEAE0] pt-2 text-base font-extrabold text-[#14281D]">
                <span><LocalizedText primary={t.orderTotal} secondary={t.secondary?.orderTotal} /></span>
                <span className="font-mono text-lg text-[#1F4E37]">
                  ₹{cartDetails.subtotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="mt-4 flex gap-3">
              {step !== 'cart' && (
                <button
                  onClick={() =>
                    setStep(step === 'payment' ? 'delivery' : 'cart')
                  }
                  className="rounded-full border border-[#D4CCB9] px-5 py-3 text-sm font-bold text-[#14281D]"
                >
                  <LocalizedText primary={t.back} secondary={t.secondary?.back} />
                </button>
              )}

              {step === 'cart' && (
                <button
                  onClick={() => setStep('delivery')}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1F4E37] py-3 text-sm font-bold text-white transition hover:bg-[#173B29]"
                >
                  <LocalizedText primary={t.continueAddress} secondary={t.secondary?.continueAddress} />
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              {step === 'delivery' && (
                <button
                  onClick={() => setStep('payment')}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1F4E37] py-3 text-sm font-bold text-white transition hover:bg-[#173B29]"
                >
                  <LocalizedText primary={t.continueReview} secondary={t.secondary?.continueReview} />
                  <MapPin className="h-4 w-4" />
                </button>
              )}

              {step === 'payment' && (
                <button
                  type="submit"
                  form="checkout-payment-form"
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#D96B27] py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#B8571B]"
                >
                  <LocalizedText
                    primary={`${t.saveOrder} · ₹${cartDetails.subtotal.toLocaleString('en-IN')}`}
                    secondary={t.secondary ? `${t.secondary.saveOrder} · ₹${cartDetails.subtotal.toLocaleString('ta-IN')}` : null}
                  />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
