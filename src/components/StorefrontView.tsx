import { useMemo, useState } from 'react';
import { ArrowDown, Plus, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { HERO_BURGER_IMAGE } from '../data/menuMedia';
import {
  CATEGORY_LABELS,
  CartItem,
  MenuItem,
  OrderType,
  SET_UPGRADE_PRICE,
  STORE_FILTER_TABS,
  StoreCategoryFilter,
} from '../types/burger';
import { formatKRW } from '../services/storage';
import { MenuVisual } from './MenuVisual';
import { CartContent } from './CartPanel';

interface StorefrontViewProps {
  menus: MenuItem[];
  cart: CartItem[];
  orderType: OrderType;
  onOrderTypeChange: (type: OrderType) => void;
  onSelectMenu: (menu: MenuItem, asSet: boolean) => void;
  onUpdateCartQty: (cartItemId: string, delta: number) => void;
  onRemoveCartItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onSubmitOrder: () => void;
  cartError: string | null;
}

export function StorefrontView({
  menus,
  cart,
  orderType,
  onOrderTypeChange,
  onSelectMenu,
  onUpdateCartQty,
  onRemoveCartItem,
  onClearCart,
  onSubmitOrder,
  cartError,
}: StorefrontViewProps) {
  const [activeFilter, setActiveFilter] = useState<StoreCategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const flagshipBurger = useMemo(
    () => menus.find((m) => m.id === 'burger-double') ?? menus.find((m) => m.category === 'burger'),
    [menus]
  );

  const filteredMenus = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menus.filter((item) => {
      if (activeFilter === 'set') {
        if (!item.setAvailable) return false;
      } else if (activeFilter !== 'all') {
        if (item.category !== activeFilter) return false;
      }

      if (q) {
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [menus, activeFilter, searchQuery]);

  const scrollToMenu = (targetFilter?: StoreCategoryFilter) => {
    if (targetFilter) setActiveFilter(targetFilter);
    const el = document.getElementById('menu-catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="pb-16">
      {/* Storefront Hero: Balanced 2-column split */}
      <section className="border-b border-[#E8DCCB] bg-[#FAF6F0]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#C81D25] mb-3">
                <span>직화 수제버거 전문점</span>
                <span aria-hidden="true" className="text-[#C7B7A3]">·</span>
                <span className="text-[#6B5E55]">매장 식사 및 포장 주문</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-[#1E1916] leading-[1.18] text-balance">
                주문 즉시 구워내는
                <br />
                <span className="text-[#C81D25]">BURGER HOUSE</span> 시그니처
              </h1>

              <p className="mt-4 text-sm sm:text-base text-[#5C5048] leading-relaxed max-w-[46ch]">
                100% 순소고기 직화 패티와 매일 아침 구운 브리오슈 번. 원하는 토핑 추가부터
                단품·세트 구성(+2,500원)까지 내 취향대로 바로 주문하세요.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToMenu()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#C81D25] hover:bg-[#A3151C] text-[#FAF6F0] text-sm font-bold transition-colors min-h-[48px] whitespace-nowrap"
                >
                  <span>메뉴 바로 주문하기</span>
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToMenu('set')}
                  className="inline-flex items-center px-5 py-3.5 rounded-xl border border-[#D7C5AE] bg-white hover:bg-[#F4ECE1] text-[#1E1916] text-sm font-semibold transition-colors min-h-[48px] whitespace-nowrap"
                >
                  세트 메뉴 보기
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-[#E8DCCB] grid grid-cols-3 gap-4 max-w-md">
                <div>
                  <p className="font-display text-2xl font-bold text-[#1E1916] tabular-nums">
                    +2,500원
                  </p>
                  <p className="text-xs text-[#6B5E55] mt-0.5">감자튀김 + 음료 세트</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#1E1916] tabular-nums">
                    {menus.length}종
                  </p>
                  <p className="text-xs text-[#6B5E55] mt-0.5">버거 · 사이드 · 음료</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#C81D25]">
                    맞춤 조리
                  </p>
                  <p className="text-xs text-[#6B5E55] mt-0.5">토핑 추가 · 재료 제외</p>
                </div>
              </div>
            </div>

            {/* Right Dominant Media Anchor */}
            <div className="lg:col-span-6 flex">
              <button
                type="button"
                onClick={() => {
                  if (flagshipBurger && !flagshipBurger.isSoldOut && flagshipBurger.stock > 0) {
                    onSelectMenu(flagshipBurger, false);
                  }
                }}
                disabled={!flagshipBurger || flagshipBurger.isSoldOut || flagshipBurger.stock <= 0}
                className="group relative w-full min-h-[260px] sm:min-h-[340px] lg:h-full rounded-2xl overflow-hidden border border-[#E2D5C3] text-left bg-[#2E2723]"
              >
                <img
                  src={HERO_BURGER_IMAGE}
                  alt="BURGER HOUSE 대표 메뉴 더블 패티 버거"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E1916]/85 via-[#1E1916]/20 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#F2B705]">
                      대표 메뉴 · 클릭하여 바로 담기
                    </p>
                    <p className="mt-1 text-xl sm:text-2xl font-bold text-[#FAF6F0]">
                      {flagshipBurger ? flagshipBurger.name : '더블 패티 버거'}
                    </p>
                  </div>
                  <span className="font-mono-num text-lg sm:text-xl font-bold text-[#FAF6F0] shrink-0">
                    {formatKRW(flagshipBurger ? flagshipBurger.price : 8500)}
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog + Sticky Cart Workspace */}
      <section
        id="menu-catalog"
        className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10"
      >
        {/* Filter & Search Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E8DCCB]">
          <div
            role="tablist"
            aria-label="메뉴 카테고리"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0"
          >
            {STORE_FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                    isActive
                      ? 'bg-[#1E1916] text-[#FAF6F0]'
                      : 'bg-[#F4ECE1] text-[#5C5048] hover:bg-[#EAE0D0] hover:text-[#1E1916]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64 shrink-0">
            <Search
              className="w-4 h-4 text-[#8C7E73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="메뉴 이름 검색"
              aria-label="메뉴 검색"
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-[#E2D5C3] text-sm text-[#1E1916] placeholder:text-[#9A8C80] focus:border-[#C81D25] focus:outline-none min-h-[40px]"
            />
          </div>
        </div>

        {/* Section Subtitle when Set filter is active */}
        {activeFilter === 'set' && (
          <div className="mt-5 px-4 py-3 rounded-xl bg-[#FFF8E6] border border-[#F0D999] text-sm text-[#5C4710] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="font-semibold text-[#1E1916]">세트 구성 안내</strong> —
              모든 버거 세트에는 감자튀김과 선택 음료가 포함되며, 단품 가격에{' '}
              <span className="font-mono-num font-bold text-[#C81D25]">+2,500원</span>이
              추가됩니다.
            </span>
          </div>
        )}

        {/* Catalog Grid + Desktop Sticky Cart */}
        <div className="mt-7 grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-8 items-start">
          {/* Menu Grid */}
          <div>
            {filteredMenus.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-2xl border border-[#E8DCCB]">
                <p className="text-base font-semibold text-[#1E1916]">
                  검색 조건에 맞는 메뉴가 없습니다.
                </p>
                <p className="mt-1 text-sm text-[#6B5E55]">
                  다른 카테고리를 선택하거나 검색어를 초기화해 보세요.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-4 px-4 py-2 rounded-lg bg-[#1E1916] text-[#FAF6F0] text-sm font-semibold hover:bg-[#2E2723] transition-colors"
                >
                  전체 메뉴 보기
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMenus.map((item) => {
                  const soldOut = item.isSoldOut || item.stock <= 0;
                  const isSetTab = activeFilter === 'set';
                  const displayPrice = isSetTab
                    ? item.price + SET_UPGRADE_PRICE
                    : item.price;

                  return (
                    <motion.article
                      key={`${item.id}-${isSetTab ? 'set' : 'std'}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`group flex flex-col bg-white rounded-2xl border border-[#E8DCCB] overflow-hidden transition-all duration-200 ${
                        soldOut
                          ? 'opacity-70'
                          : 'hover:-translate-y-0.5 hover:shadow-md hover:border-[#D7C5AE]'
                      }`}
                    >
                      <button
                        type="button"
                        disabled={soldOut}
                        onClick={() => onSelectMenu(item, isSetTab)}
                        className="flex flex-col flex-1 text-left disabled:cursor-not-allowed"
                      >
                        <div className="relative w-full aspect-[4/3]">
                          <MenuVisual
                            imageKey={item.imageKey}
                            customImageUrl={item.customImageUrl}
                            alt={item.name}
                            className="w-full h-full"
                            zoomOnHover={!soldOut}
                          />
                          {soldOut && (
                            <div className="absolute inset-0 bg-[#1E1916]/55 flex items-center justify-center">
                              <span className="font-display text-lg font-bold tracking-wider text-[#FAF6F0] px-4 py-1.5 bg-[#1E1916]/85 rounded-lg">
                                품절 · SOLD OUT
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex-1 p-5 flex flex-col">
                          {/* Clean unboxed metadata */}
                          <div className="flex items-center gap-1.5 text-xs text-[#786A60]">
                            <span>{isSetTab ? '버거 세트' : CATEGORY_LABELS[item.category]}</span>
                            <span aria-hidden="true">·</span>
                            {soldOut ? (
                              <span className="font-semibold text-[#C81D25]">품절</span>
                            ) : (
                              <span className="tabular-nums">재고 {item.stock}개</span>
                            )}
                            {!isSetTab && item.setAvailable && !soldOut && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#B47B00] font-medium">세트 가능</span>
                              </>
                            )}
                          </div>

                          <h3 className="mt-1.5 text-base font-bold text-[#1E1916]">
                            {item.name}
                            {isSetTab ? ' 세트' : ''}
                          </h3>

                          <p className="mt-1.5 text-xs sm:text-[13px] text-[#5C5048] leading-relaxed line-clamp-2 flex-1">
                            {isSetTab
                              ? `${item.description} (감자튀김 + 음료 포함)`
                              : item.description}
                          </p>

                          <div className="mt-4 pt-3.5 border-t border-[#F2E9DC] flex items-center justify-between gap-2">
                            <span className="font-mono-num text-base font-bold text-[#1E1916]">
                              {formatKRW(displayPrice)}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                                soldOut
                                  ? 'bg-[#F4ECE1] text-[#8C7E73]'
                                  : 'bg-[#FAF6F0] text-[#C81D25] group-hover:bg-[#C81D25] group-hover:text-[#FAF6F0]'
                              }`}
                            >
                              {soldOut ? (
                                '주문 불가'
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>담기</span>
                                </>
                              )}
                            </span>
                          </div>
                        </div>
                      </button>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Desktop Embedded Sticky Cart Panel */}
          <aside
            aria-label="실시간 장바구니"
            className="hidden xl:block sticky top-24 bg-white rounded-2xl border border-[#E8DCCB] overflow-hidden max-h-[calc(100vh-7.5rem)]"
          >
            <CartContent
              cart={cart}
              menus={menus}
              orderType={orderType}
              onOrderTypeChange={onOrderTypeChange}
              onUpdateQty={onUpdateCartQty}
              onRemoveItem={onRemoveCartItem}
              onClearCart={onClearCart}
              onSubmitOrder={onSubmitOrder}
              errorMessage={cartError}
            />
          </aside>
        </div>
      </section>
    </div>
  );
}
