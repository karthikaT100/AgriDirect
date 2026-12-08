import { CheckCircle2, ClipboardList, Truck, X } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { getCopy, getLocalizedFarmerName, getLocalizedProductText } from '../data/translations';
import LocalizedText from './LocalizedText';

export default function OrdersModal({ isOpen, onClose }) {
  const { orders, listings, farmerById, langMode } = useMarketplace();
  const t = getCopy(langMode);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.orderHistory}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <div className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#DFD8C8] bg-[#FAF8F4] p-6 shadow-2xl sm:p-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD6C8] bg-white text-[#14281D] hover:bg-[#F3EFE6]"
          aria-label={t.close}
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1F4E37]">
          <ClipboardList className="h-4 w-4" />
          <LocalizedText primary={t.orderHistory} secondary={t.secondary?.orderHistory} />
        </div>
        <h3 className="mt-1 font-serif text-3xl text-[#14281D]">
          <LocalizedText primary={t.ordersTitle} secondary={t.secondary?.ordersTitle} />
        </h3>

        {orders.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#D4CCB9] bg-white p-10 text-center">
            <p className="font-semibold text-[#14281D]">
              <LocalizedText primary={t.noOrders} secondary={t.secondary?.noOrders} />
            </p>
            <p className="mt-1 text-xs text-[#5B685E]">
              <LocalizedText primary={t.noOrdersDesc} secondary={t.secondary?.noOrdersDesc} />
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-[#E2DDD0] bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE0] pb-3">
                  <div>
                    <span className="font-mono text-sm font-extrabold text-[#14281D]">
                      {order.id}
                    </span>
                    <span className="ml-2 text-xs text-[#5B685E]">
                      <LocalizedText
                        primary={new Date(order.createdAt).toLocaleString(langMode === 'ta' ? 'ta-IN' : 'en-IN')}
                        secondary={langMode === 'ta-en'
                          ? new Date(order.createdAt).toLocaleString('ta-IN')
                          : null}
                      />
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F2EB] px-3 py-1 text-[11px] font-bold text-[#1F4E37]">
                    <Truck className="h-3 w-3" />
                    <LocalizedText
                      primary={order.status === 'Pending' ? t.orderStatusPending : order.status}
                      secondary={order.status === 'Pending' ? t.secondary?.orderStatusPending : null}
                    />
                  </span>
                </div>

                <div className="mt-3 space-y-1.5 text-xs">
                  {order.items.map((item) => {
                    const product = listings.find((listing) => listing.id === item.id) || {
                      name: item.name,
                      taName: item.taName,
                      description: '',
                    };
                    const productText = getLocalizedProductText(product, langMode);
                    const farmer = farmerById[product.farmerId];
                    const farmerName = farmer
                      ? getLocalizedFarmerName(farmer, langMode)
                      : { name: item.farmerName?.replace(/\s*\(Sample\)/gi, ''), secondaryName: null };

                    return (
                      <div
                        key={`${order.id}-${item.id}`}
                        className="flex justify-between text-[#2E3D33]"
                      >
                        <span>
                          {item.qty} ×{' '}
                          <LocalizedText
                            primary={productText.name}
                            secondary={productText.secondaryName}
                          />{' '}
                          <span className="text-[#758279]">
                            (<LocalizedText primary={farmerName.name} secondary={farmerName.secondaryName} />)
                          </span>
                        </span>
                        <span className="font-mono font-bold">
                          ₹{(item.unitPrice * item.qty).toLocaleString('en-IN')}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFEAE0] pt-3 text-xs">
                  <span className="flex items-center gap-1 text-[#5B685E]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#1F4E37]" />
                    <LocalizedText primary={t.demoPreference} secondary={t.secondary?.demoPreference} />
                  </span>
                  <div className="font-mono">
                    <span className="mr-3 font-bold text-[#D96B27]">
                      <LocalizedText
                        primary={`${t.saved} ₹${order.savings.toLocaleString('en-IN')}`}
                        secondary={t.secondary ? `${t.secondary.saved} ₹${order.savings.toLocaleString('ta-IN')}` : null}
                      />
                    </span>
                    <span className="text-sm font-extrabold text-[#14281D]">
                      <LocalizedText
                        primary={`${t.total}: ₹${order.subtotal.toLocaleString('en-IN')}`}
                        secondary={t.secondary ? `${t.secondary.total}: ₹${order.subtotal.toLocaleString('ta-IN')}` : null}
                      />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
