import { ShoppingBag } from 'lucide-react';

export type AppRoute = 'store' | 'orders' | 'admin';

interface NavbarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  cartItemCount: number;
  onOpenCart: () => void;
}

export function Navbar({
  activeRoute,
  onNavigate,
  cartItemCount,
  onOpenCart,
}: NavbarProps) {
  const navItems: { route: AppRoute; label: string; href: string }[] = [
    { route: 'store', label: '메뉴 주문', href: '#/' },
    { route: 'orders', label: '주문 조회', href: '#/orders' },
    { route: 'admin', label: '매장 관리', href: '#/admin' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF6F0]/95 backdrop-blur-sm border-b border-[#E8DCCB]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('store');
          }}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#C81D25] whitespace-nowrap shrink-0"
        >
          BURGER HOUSE
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="주 메뉴" className="flex items-center gap-4 sm:gap-7">
          {navItems.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.route);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#1E1916] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-[21px] after:h-[2px] after:bg-[#C81D25]'
                    : 'text-[#6B5E55] hover:text-[#1E1916]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C81D25] hover:bg-[#A3151C] text-[#FAF6F0] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>장바구니</span>
            {cartItemCount > 0 && (
              <span className="font-mono-num text-xs bg-[#F2B705] text-[#1E1916] font-bold px-1.5 py-0.5 rounded">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
