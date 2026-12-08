import {
  Building2,
  CheckCircle2,
  Info,
  LogOut,
  Sprout,
  Tractor,
  User,
  X,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { DEMO_ACCOUNTS } from '../data/mockMarketplace';

export default function AuthModal({ isOpen, onClose }) {
  const { user, signInDemo, signOut, connectionStatus } = useMarketplace();

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AgriDirect demo profiles"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#DFD8C8] bg-[#FAF8F4] p-6 shadow-2xl sm:p-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD6C8] bg-white text-[#14281D] hover:bg-[#F3EFE6]"
          aria-label="Close authentication modal"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1F4E37]">
          <Sprout className="h-4 w-4" />
          AgriDirect Demo Profiles
        </div>
        <h3 className="mt-1 font-serif text-3xl text-[#14281D]">
          {user ? 'Demo Account & Role Switcher' : 'Choose a demo profile'}
        </h3>
        <p className="mt-1 text-xs text-[#56665B]">
          Demo profile selection is stored in this browser. No password or real account is created.
        </p>

        {/* Active Account Banner */}
        {user && (
          <div className="mt-5 flex items-center justify-between rounded-2xl border border-[#C8DEC9] bg-white p-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#1F4E37]">
                Demo profile ({user.role})
              </p>
              <p className="text-base font-bold text-[#14281D]">{user.name}</p>
              <p className="text-xs text-[#5B685E]">
                {user.email} • {user.location}
              </p>
            </div>
            <button
              onClick={signOut}
              className="flex items-center gap-1.5 rounded-full border border-[#DDD6C8] px-3.5 py-2 text-xs font-bold text-[#14281D] hover:bg-[#F3EFE6]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        )}

        {/* Quick Demo Role Accounts */}
        <div className="mt-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#5B685E]">
            Select a sample role
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5">
            {DEMO_ACCOUNTS.map((acc) => {
              const active = user?.id === acc.id;
              const Icon =
                acc.role === 'business'
                  ? Building2
                  : acc.role === 'farmer'
                  ? Tractor
                  : User;

              return (
                <button
                  key={acc.id}
                  onClick={() => {
                    signInDemo(acc.id);
                    onClose();
                  }}
                  className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                    active
                      ? 'border-[#1F4E37] bg-[#EFF6F1]'
                      : 'border-[#E2DDD0] bg-white hover:border-[#1F4E37]/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F4E37] text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#14281D]">{acc.name}</p>
                      <p className="text-[11px] text-[#5B685E]">
                        {acc.role.toUpperCase()} • {acc.location} • DEMO
                      </p>
                    </div>
                  </div>
                  {active && (
                    <CheckCircle2 className="h-5 w-5 text-[#1F4E37]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Real sign-in and registration are not connected. Supabase
            {connectionStatus.connected ? ' responds to a read-only health check' : ' is not verified'}; this does not authenticate users or save marketplace records.
          </p>
        </div>
      </div>
    </div>
  );
}
