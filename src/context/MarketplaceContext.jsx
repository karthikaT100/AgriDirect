import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEMO_ACCOUNTS,
  INITIAL_ADDRESSES,
  INITIAL_BULK_ENQUIRIES,
  INITIAL_FARMERS,
  INITIAL_LISTINGS,
} from '../data/mockMarketplace';
import {
  storageAdapter,
  testSupabaseConnection,
} from '../lib/supabaseClient';

const STORAGE_KEYS = {
  CART: 'agridirect_cart_tn_v3',
  USER: 'agridirect_auth_tn_v3',
  LISTINGS: 'agridirect_listings_tn_v3',
  FARMERS: 'agridirect_farmers_tn_v3',
  ORDERS: 'agridirect_orders_tn_v3',
  WISHLIST: 'agridirect_wishlist_tn_v3',
  ADDRESSES: 'agridirect_addresses_tn_v3',
  BULK: 'agridirect_bulk_tn_v3',
  LANG: 'agridirect_lang_tn_v3',
};

const MarketplaceContext = createContext(null);
const LEGACY_DEMO_ADDRESS_PHONE = '9840012345';
const INITIAL_LISTING_IMAGES = new Map(
  INITIAL_LISTINGS.map((listing) => [listing.id, listing.image])
);

export function MarketplaceProvider({ children }) {
  const [user, setUser] = useState(() =>
    storageAdapter.read(STORAGE_KEYS.USER, DEMO_ACCOUNTS[0])
  );
  const [buyerMode, setBuyerMode] = useState(() =>
    user?.role === 'business' ? 'business' : 'consumer'
  );
  const [farmers, setFarmers] = useState(() =>
    storageAdapter.read(STORAGE_KEYS.FARMERS, INITIAL_FARMERS)
  );
  const [listings, setListings] = useState(() => {
    const savedListings = storageAdapter.read(STORAGE_KEYS.LISTINGS, INITIAL_LISTINGS);
    if (!Array.isArray(savedListings)) return INITIAL_LISTINGS;
    return savedListings.map((listing) => {
      const currentImage = INITIAL_LISTING_IMAGES.get(listing.id);
      return currentImage && listing.image !== currentImage
        ? { ...listing, image: currentImage }
        : listing;
    });
  });
  const [cart, setCart] = useState(() =>
    storageAdapter.read(STORAGE_KEYS.CART, [
      { productId: 'prod-1', qty: 1 },
      { productId: 'prod-3', qty: 2 },
    ])
  );
  const [wishlist, setWishlist] = useState(() =>
    storageAdapter.read(STORAGE_KEYS.WISHLIST, ['prod-2'])
  );
  const [addresses, setAddresses] = useState(() => {
    const savedAddresses = storageAdapter.read(
      STORAGE_KEYS.ADDRESSES,
      INITIAL_ADDRESSES
    );
    const [demoAddress] = INITIAL_ADDRESSES;

    return Array.isArray(savedAddresses)
      ? savedAddresses.map((address) =>
          address.id === demoAddress.id &&
          address.label === demoAddress.label &&
          address.recipientName === demoAddress.recipientName &&
          address.phone === LEGACY_DEMO_ADDRESS_PHONE
            ? { ...address, phone: demoAddress.phone }
            : address
        )
      : savedAddresses;
  });
  const [orders, setOrders] = useState(() =>
    storageAdapter.read(STORAGE_KEYS.ORDERS, [])
  );
  const [bulkEnquiries, setBulkEnquiries] = useState(() =>
    storageAdapter.read(STORAGE_KEYS.BULK, INITIAL_BULK_ENQUIRIES)
  );
  const [langMode, setLangMode] = useState(() =>
    storageAdapter.read(STORAGE_KEYS.LANG, 'ta-en')
  );
  const [connectionStatus, setConnectionStatus] = useState({
    checked: false,
    connected: false,
    mode: 'demo',
    reason: 'Checking backend configuration...',
  });

  // Test Supabase connectivity on mount (never claims connected unless verified)
  useEffect(() => {
    let active = true;
    testSupabaseConnection().then((status) => {
      if (active) {
        setConnectionStatus({ checked: true, ...status });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    storageAdapter.write(STORAGE_KEYS.USER, user);
  }, [user]);

  useEffect(() => {
    storageAdapter.write(STORAGE_KEYS.FARMERS, farmers);
  }, [farmers]);

  useEffect(() => {
    storageAdapter.write(STORAGE_KEYS.LISTINGS, listings);
  }, [listings]);

  useEffect(() => {
    storageAdapter.write(STORAGE_KEYS.CART, cart);
  }, [cart]);

  useEffect(() => {
    storageAdapter.write(STORAGE_KEYS.WISHLIST, wishlist);
  }, [wishlist]);

  useEffect(() => {
    storageAdapter.write(STORAGE_KEYS.ADDRESSES, addresses);
  }, [addresses]);

  useEffect(() => {
    storageAdapter.write(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  useEffect(() => {
    storageAdapter.write(STORAGE_KEYS.BULK, bulkEnquiries);
  }, [bulkEnquiries]);

  useEffect(() => {
    storageAdapter.write(STORAGE_KEYS.LANG, langMode);
  }, [langMode]);

  useEffect(() => {
    document.documentElement.lang = langMode === 'ta' ? 'ta' : 'en';
  }, [langMode]);

  const farmerById = useMemo(() => {
    const map = {};
    farmers.forEach((f) => {
      map[f.id] = f;
    });
    return map;
  }, [farmers]);

  const getUnitPrice = (product, qty = 1) => {
    if (!product) return 0;
    const qualifiesForBulk = buyerMode === 'business' || qty >= product.bulkMinQty;
    return qualifiesForBulk ? product.bulkPrice : product.retailPrice;
  };

  const cartDetails = useMemo(() => {
    let subtotal = 0;
    let marketTotal = 0;
    let totalItems = 0;

    const items = cart
      .map((entry) => {
        const product = listings.find((p) => p.id === entry.productId);
        if (!product) return null;
        const farmer = farmerById[product.farmerId];
        const unitPrice = getUnitPrice(product, entry.qty);
        const lineTotal = unitPrice * entry.qty;
        const lineMarket = product.marketPrice * entry.qty;
        subtotal += lineTotal;
        marketTotal += lineMarket;
        totalItems += entry.qty;
        return {
          ...entry,
          product,
          farmer,
          unitPrice,
          isBulkApplied: unitPrice === product.bulkPrice,
          lineTotal,
          lineSavings: Math.max(0, lineMarket - lineTotal),
        };
      })
      .filter(Boolean);

    return {
      items,
      subtotal,
      marketTotal,
      totalSavings: Math.max(0, marketTotal - subtotal),
      totalItems,
    };
  }, [cart, listings, farmerById, buyerMode]);

  const addToCart = (productId, qty = 1) => {
    const product = listings.find((p) => p.id === productId);
    if (!product || product.stock <= 0) return false;
    const minQty = product.minOrderQty || 1;
    if (product.stock < minQty) return false;
    const safeAdd = Math.max(minQty, Math.floor(Number(qty) || minQty));
    const existing = cart.find((item) => item.productId === productId);
    if (existing && safeAdd > product.stock - existing.qty) return false;

    setCart((prev) => {
      const current = prev.find((item) => item.productId === productId);
      if (current) {
        const nextQty = Math.min(product.stock, current.qty + safeAdd);
        return prev.map((item) =>
          item.productId === productId ? { ...item, qty: nextQty } : item
        );
      }
      return [...prev, { productId, qty: Math.min(product.stock, safeAdd) }];
    });
    return true;
  };

  const updateCartQty = (productId, nextQty) => {
    const product = listings.find((p) => p.id === productId);
    if (!product || nextQty <= 0 || product.stock < (product.minOrderQty || 1)) {
      removeFromCart(productId);
      return;
    }
    const minQty = product?.minOrderQty || 1;
    const maxQty = product?.stock ?? nextQty;
    const clamped = Math.max(minQty, Math.min(maxQty, Math.floor(Number(nextQty) || minQty)));
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, qty: clamped } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const addAddress = (addr) => {
    const created = {
      ...addr,
      id: `addr-${Date.now()}`,
      isDefault: addresses.length === 0 || Boolean(addr.isDefault),
    };
    setAddresses((prev) => {
      const base = created.isDefault
        ? prev.map((a) => ({ ...a, isDefault: false }))
        : prev;
      return [created, ...base];
    });
    return created;
  };

  const removeAddress = (id) => {
    setAddresses((prev) => {
      const removedDefault = prev.some((address) => address.id === id && address.isDefault);
      const remaining = prev.filter((address) => address.id !== id);
      return removedDefault && remaining.length
        ? remaining.map((address, index) => ({ ...address, isDefault: index === 0 }))
        : remaining;
    });
  };

  const setDefaultAddress = (id) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    );
  };

  const placeOrder = ({ address, hub, paymentMethod, notes }) => {
    if (cartDetails.items.length === 0) return { ok: false, error: 'Cart is empty.' };
    if (!address || address.trim().length < 8) {
      return { ok: false, error: 'Please provide a complete delivery address.' };
    }

    // Verify stock availability before saving order
    for (const entry of cartDetails.items) {
      if (entry.qty < (entry.product.minOrderQty || 1)) {
        return {
          ok: false,
          error: `${entry.product.name} requires a minimum order of ${entry.product.minOrderQty || 1}.`,
        };
      }
      if (entry.qty > entry.product.stock) {
        return {
          ok: false,
          error: `Only ${entry.product.stock} units available for ${entry.product.name}.`,
        };
      }
    }

    const newOrder = {
      id: `AGD-DEMO-${Math.floor(100000 + Math.random() * 900000)}`,
      isDemoOrder: true,
      createdAt: new Date().toISOString(),
      buyerId: user?.id || 'guest',
      buyerName: user?.name || 'Guest Buyer',
      buyerRole: buyerMode,
      items: cartDetails.items.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        taName: item.product.taName,
        qty: item.qty,
        unit: item.product.unit,
        unitPrice: item.unitPrice,
        farmerId: item.product.farmerId,
        farmerName: item.farmer?.name || 'Sample Farm',
      })),
      subtotal: cartDetails.subtotal,
      savings: cartDetails.totalSavings,
      address: address.trim(),
      hub,
      paymentMethod,
      notes: (notes || '').trim(),
      status: 'Pending',
    };

    const updatedListings = listings.map((product) => {
      const bought = cartDetails.items.find((item) => item.product.id === product.id);
      return bought
        ? { ...product, stock: Math.max(0, product.stock - bought.qty) }
        : product;
    });
    const updatedOrders = [newOrder, ...orders];

    if (!storageAdapter.write(STORAGE_KEYS.LISTINGS, updatedListings)) {
      return { ok: false, error: 'Could not save demo inventory in browser storage. No order was placed.' };
    }
    if (!storageAdapter.write(STORAGE_KEYS.ORDERS, updatedOrders)) {
      const inventoryRestored = storageAdapter.write(STORAGE_KEYS.LISTINGS, listings);
      return {
        ok: false,
        error: inventoryRestored
          ? 'Could not save the demo order in browser storage. No order was placed.'
          : 'Order storage failed and inventory could not be restored. Reset demo data before continuing.',
      };
    }

    setListings(updatedListings);
    setOrders(updatedOrders);
    clearCart();
    return { ok: true, order: newOrder };
  };

  const updateOrderStatus = (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: nextStatus, updatedAt: new Date().toISOString() }
          : o
      )
    );
  };

  const signInDemo = (accountId) => {
    const account = DEMO_ACCOUNTS.find((a) => a.id === accountId);
    if (!account) return;
    setUser(account);
    if (account.role === 'business') setBuyerMode('business');
    if (account.role === 'consumer') setBuyerMode('consumer');
  };

  const signOut = () => setUser(null);

  const addHarvestListing = (newItem) => {
    const timestamp = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const created = {
      ...newItem,
      id: `prod-${Date.now()}`,
      isDemoSample: true,
      harvestedAgo: newItem.harvestDate ? `Harvested ${newItem.harvestDate}` : 'Added Today',
      priceUpdatedAt: `${timestamp} (Farmer Entry)`,
    };
    setListings((prev) => [created, ...prev]);
    return created;
  };

  const updateListing = (productId, updates) => {
    const timestamp = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    setListings((prev) =>
      prev.map((item) =>
        item.id === productId
          ? {
              ...item,
              ...updates,
              priceUpdatedAt: `${timestamp} (Updated)`,
            }
          : item
      )
    );
  };

  const deleteListing = (productId) => {
    setListings((prev) => prev.filter((item) => item.id !== productId));
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    setWishlist((prev) => prev.filter((id) => id !== productId));
  };

  const updateFarmerProfile = (farmerId, updates) => {
    setFarmers((prev) =>
      prev.map((f) => (f.id === farmerId ? { ...f, ...updates } : f))
    );
  };

  const createBulkEnquiry = (enquiry) => {
    const created = {
      ...enquiry,
      id: `ENQ-${Math.floor(100 + Math.random() * 900)}`,
      isDemoSample: true,
      status: 'Open',
      createdAt: new Date().toISOString(),
    };
    setBulkEnquiries((prev) => [created, ...prev]);
    return created;
  };

  const submitFarmerQuote = (enquiryId, farmerQuotePrice, farmerQuoteNotes) => {
    setBulkEnquiries((prev) =>
      prev.map((e) =>
        e.id === enquiryId
          ? {
              ...e,
              status: 'Quoted',
              farmerQuotePrice: Number(farmerQuotePrice),
              farmerQuoteNotes: farmerQuoteNotes || '',
            }
          : e
      )
    );
  };

  const acceptBulkQuote = (enquiryId) => {
    setBulkEnquiries((prev) =>
      prev.map((e) => (e.id === enquiryId ? { ...e, status: 'Accepted' } : e))
    );
  };

  const resetDemoData = () => {
    const initialCart = [
      { productId: 'prod-1', qty: 1 },
      { productId: 'prod-3', qty: 2 },
    ];
    const resetValues = {
      [STORAGE_KEYS.USER]: DEMO_ACCOUNTS[0],
      [STORAGE_KEYS.FARMERS]: INITIAL_FARMERS,
      [STORAGE_KEYS.LISTINGS]: INITIAL_LISTINGS,
      [STORAGE_KEYS.CART]: initialCart,
      [STORAGE_KEYS.WISHLIST]: ['prod-2'],
      [STORAGE_KEYS.ADDRESSES]: INITIAL_ADDRESSES,
      [STORAGE_KEYS.BULK]: INITIAL_BULK_ENQUIRIES,
      [STORAGE_KEYS.ORDERS]: [],
    };

    if (!storageAdapter.writeMany(resetValues)) return false;

    setUser(DEMO_ACCOUNTS[0]);
    setBuyerMode('consumer');
    setFarmers(INITIAL_FARMERS);
    setListings(INITIAL_LISTINGS);
    setCart(initialCart);
    setWishlist(['prod-2']);
    setAddresses(INITIAL_ADDRESSES);
    setBulkEnquiries(INITIAL_BULK_ENQUIRIES);
    setOrders([]);
    return true;
  };

  return (
    <MarketplaceContext.Provider
      value={{
        user,
        buyerMode,
        setBuyerMode,
        farmers,
        farmerById,
        listings,
        cartDetails,
        wishlist,
        addresses,
        orders,
        bulkEnquiries,
        langMode,
        setLangMode,
        connectionStatus,
        getUnitPrice,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        addAddress,
        removeAddress,
        setDefaultAddress,
        placeOrder,
        updateOrderStatus,
        signInDemo,
        signOut,
        addHarvestListing,
        updateListing,
        deleteListing,
        updateFarmerProfile,
        createBulkEnquiry,
        submitFarmerQuote,
        acceptBulkQuote,
        resetDemoData,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider');
  }
  return ctx;
}
