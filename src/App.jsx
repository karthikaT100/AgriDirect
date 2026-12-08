import DemoModeBanner from './components/DemoModeBanner';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import LivePriceTicker from './components/LivePriceTicker';
import MarketplaceCatalog from './components/MarketplaceCatalog';
import Navbar from './components/Navbar';
import RegionalMapSection from './components/RegionalMapSection';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { lazy, Suspense, useState } from 'react';
import { getCopy } from './data/translations';
import LocalizedText from './components/LocalizedText';

const AuthModal = lazy(() => import('./components/AuthModal'));
const BulkPortal = lazy(() => import('./components/BulkPortal'));
const CartDrawer = lazy(() => import('./components/CartDrawer'));
const ConsumerHubModal = lazy(() => import('./components/ConsumerHubModal'));
const FarmerPortal = lazy(() => import('./components/FarmerPortal'));
const FarmerProfileModal = lazy(() => import('./components/FarmerProfileModal'));
const OrdersModal = lazy(() => import('./components/OrdersModal'));
const PriceDiscoverySection = lazy(() => import('./components/PriceDiscoverySection'));
const ProductDetailModal = lazy(() => import('./components/ProductDetailModal'));

function AgriDirectShell() {
  const { user, langMode } = useMarketplace();
  const t = getCopy(langMode);
  const [activeTab, setActiveTab] = useState('marketplace');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [highlightedFarmerId, setHighlightedFarmerId] = useState('farm-1');
  const [inspectedFarmer, setInspectedFarmer] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isConsumerHubOpen, setIsConsumerHubOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleJumpToMap = (farmer) => {
    setHighlightedFarmerId(farmer.id);
    setActiveTab('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterByRegion = (regionId) => {
    setSelectedRegion(regionId);
    setActiveTab('marketplace');
    setTimeout(() => {
      document
        .getElementById('catalog-section')
        ?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const scrollToCatalog = () => {
    setActiveTab('marketplace');
    setTimeout(() => {
      document
        .getElementById('catalog-section')
        ?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4]">
      <LivePriceTicker />
      <DemoModeBanner />
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
        onOpenAccount={() =>
          user ? setIsConsumerHubOpen(true) : setIsAuthOpen(true)
        }
      />

      <main className="flex-1">
        {activeTab === 'marketplace' && (
          <>
            <HeroSection
              onExploreCatalog={scrollToCatalog}
              onExploreMap={() => {
                setActiveTab('map');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenPortal={() => {
                setActiveTab('farmer-portal');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            <MarketplaceCatalog
              selectedRegion={selectedRegion}
              setSelectedRegion={setSelectedRegion}
              onSelectProduct={setSelectedProduct}
              onSelectFarmer={(farmer) => setInspectedFarmer(farmer)}
              onJumpToMap={handleJumpToMap}
            />
          </>
        )}

        {activeTab === 'map' && (
          <RegionalMapSection
            highlightedFarmerId={highlightedFarmerId}
            setHighlightedFarmerId={setHighlightedFarmerId}
            onFilterByRegion={handleFilterByRegion}
            onSelectFarmer={(farmer) => setInspectedFarmer(farmer)}
          />
        )}

        {activeTab === 'farmer-portal' && (
          <Suspense fallback={<p role="status" className="p-8 text-center text-sm text-[#5B685E]"><LocalizedText primary={t.loadingFarmer} secondary={t.secondary?.loadingFarmer} /></p>}>
            <FarmerPortal onOpenAuth={() => setIsAuthOpen(true)} />
          </Suspense>
        )}

        {activeTab === 'price-discovery' && (
          <Suspense fallback={<p role="status" className="p-8 text-center text-sm text-[#5B685E]"><LocalizedText primary={t.loadingPrices} secondary={t.secondary?.loadingPrices} /></p>}>
            <PriceDiscoverySection />
          </Suspense>
        )}
        {activeTab === 'bulk-portal' && (
          <Suspense fallback={<p role="status" className="p-8 text-center text-sm text-[#5B685E]"><LocalizedText primary={t.loadingBulk} secondary={t.secondary?.loadingBulk} /></p>}>
            <BulkPortal />
          </Suspense>
        )}
      </main>

      <Footer setActiveTab={setActiveTab} />

      {/* Drawers & Modals */}
      <Suspense fallback={null}>
        {isCartOpen && <CartDrawer
          isOpen
          onClose={() => setIsCartOpen(false)}
          onViewOrders={() => setIsOrdersOpen(true)}
        />}
        {isAuthOpen && <AuthModal isOpen onClose={() => setIsAuthOpen(false)} />}
        {isConsumerHubOpen && <ConsumerHubModal
          isOpen
          onClose={() => setIsConsumerHubOpen(false)}
          onSwitchProfile={() => {
            setIsConsumerHubOpen(false);
            setIsAuthOpen(true);
          }}
        />}
        {isOrdersOpen && <OrdersModal
          isOpen
          onClose={() => setIsOrdersOpen(false)}
        />}
        {inspectedFarmer && <FarmerProfileModal
          farmer={inspectedFarmer}
          onClose={() => setInspectedFarmer(null)}
          onJumpToMap={handleJumpToMap}
        />}
        {selectedProduct && <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onSelectFarmer={(farmer) => setInspectedFarmer(farmer)}
        />}
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <MarketplaceProvider>
      <AgriDirectShell />
    </MarketplaceProvider>
  );
}
