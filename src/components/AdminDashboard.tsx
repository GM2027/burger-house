import { useMemo, useState } from 'react';
import {
  BarChart3,
  ClipboardList,
  Edit3,
  Minus,
  PackageCheck,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CATEGORY_LABELS,
  IMAGE_PRESET_LABELS,
  ImagePresetKey,
  MenuCategory,
  MenuItem,
  Order,
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
  OrderStatus,
} from '../types/burger';
import { formatKRW, formatOptionSummary, formatOrderTime } from '../services/storage';
import { MenuVisual } from './MenuVisual';

type AdminTab = 'overview' | 'orders' | 'inventory';

interface AdminDashboardProps {
  menus: MenuItem[];
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onAddMenu: (menu: Omit<MenuItem, 'id'>) => void;
  onUpdateMenu: (menu: MenuItem) => void;
  onDeleteMenu: (menuId: string) => void;
  onResetAllData: () => void;
}

interface MenuFormState {
  id?: string;
  name: string;
  description: string;
  price: string;
  category: MenuCategory;
  setAvailable: boolean;
  stock: string;
  isSoldOut: boolean;
  imageKey: ImagePresetKey;
  customImageUrl: string;
}

const EMPTY_FORM: MenuFormState = {
  name: '',
  description: '',
  price: '6000',
  category: 'burger',
  setAvailable: true,
  stock: '20',
  isSoldOut: false,
  imageKey: 'burger_classic',
  customImageUrl: '',
};

export function AdminDashboard({
  menus,
  orders,
  onUpdateOrderStatus,
  onAddMenu,
  onUpdateMenu,
  onDeleteMenu,
  onResetAllData,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [menuCategoryFilter, setMenuCategoryFilter] = useState<'all' | MenuCategory>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Add/Edit Menu Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formState, setFormState] = useState<MenuFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  // Inline price editing state
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState('');

  // Statistics
  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const activeOrdersCount = orders.filter(
      (o) => o.status === 'received' || o.status === 'preparing' || o.status === 'ready'
    ).length;
    const soldOutOrLowCount = menus.filter((m) => m.isSoldOut || m.stock <= 5).length;
    return {
      totalOrders,
      totalRevenue,
      activeOrdersCount,
      soldOutOrLowCount,
    };
  }, [orders, menus]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const filteredMenus = useMemo(() => {
    if (menuCategoryFilter === 'all') return menus;
    return menus.filter((m) => m.category === menuCategoryFilter);
  }, [menus, menuCategoryFilter]);

  const lowStockMenus = useMemo(
    () => menus.filter((m) => m.isSoldOut || m.stock <= 5),
    [menus]
  );

  const openCreateModal = () => {
    setFormState(EMPTY_FORM);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (menu: MenuItem) => {
    setFormState({
      id: menu.id,
      name: menu.name,
      description: menu.description,
      price: String(menu.price),
      category: menu.category,
      setAvailable: menu.setAvailable,
      stock: String(menu.stock),
      isSoldOut: menu.isSoldOut,
      imageKey: menu.imageKey,
      customImageUrl: menu.customImageUrl ?? '',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSaveMenuForm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formState.name.trim();
    const trimmedDesc = formState.description.trim();
    const parsedPrice = Number(formState.price);
    const parsedStock = Number(formState.stock);

    if (!trimmedName) {
      setFormError('메뉴 이름을 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 100) {
      setFormError('가격은 100원 이상의 숫자로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      setFormError('재고는 0 이상의 숫자로 입력해 주세요.');
      return;
    }

    const normalizedStock = Math.floor(parsedStock);
    const normalizedPrice = Math.floor(parsedPrice);
    const payload = {
      name: trimmedName,
      description: trimmedDesc || 'BURGER HOUSE 신선한 재료로 정성껏 준비한 메뉴입니다.',
      price: normalizedPrice,
      category: formState.category,
      setAvailable: formState.category === 'burger' ? formState.setAvailable : false,
      stock: normalizedStock,
      isSoldOut: normalizedStock === 0 ? true : formState.isSoldOut,
      imageKey: formState.imageKey,
      customImageUrl: formState.customImageUrl.trim() || undefined,
    };

    if (formState.id) {
      onUpdateMenu({ id: formState.id, ...payload });
    } else {
      onAddMenu(payload);
    }
    setIsModalOpen(false);
  };

  const handleAdjustStock = (menu: MenuItem, delta: number) => {
    const nextStock = Math.max(0, menu.stock + delta);
    onUpdateMenu({
      ...menu,
      stock: nextStock,
      isSoldOut: nextStock === 0 ? true : menu.stock === 0 && nextStock > 0 ? false : menu.isSoldOut,
    });
  };

  const handleDirectStockInput = (menu: MenuItem, rawValue: string) => {
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    const nextStock = Math.floor(parsed);
    onUpdateMenu({
      ...menu,
      stock: nextStock,
      isSoldOut: nextStock === 0 ? true : menu.isSoldOut,
    });
  };

  const handleToggleSoldOut = (menu: MenuItem) => {
    if (menu.isSoldOut && menu.stock === 0) {
      // Restock to 10 when un-marking sold-out on a zero-stock item
      onUpdateMenu({ ...menu, isSoldOut: false, stock: 10 });
      return;
    }
    onUpdateMenu({ ...menu, isSoldOut: !menu.isSoldOut });
  };

  const commitInlinePrice = (menu: MenuItem) => {
    const parsed = Number(editingPriceValue);
    if (Number.isFinite(parsed) && parsed >= 100) {
      onUpdateMenu({ ...menu, price: Math.floor(parsed) });
    }
    setEditingPriceId(null);
  };

  const sidebarItems: { key: AdminTab; label: string; icon: typeof BarChart3 }[] = [
    { key: 'overview', label: '운영 현황', icon: BarChart3 },
    { key: 'orders', label: '주문 관리', icon: ClipboardList },
    { key: 'inventory', label: '메뉴 · 재고 관리', icon: PackageCheck },
  ];

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Contextual Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E8DCCB]">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#786A60]">
            <span>BURGER HOUSE</span>
            <span aria-hidden="true">/</span>
            <span>매장 관리자 콘솔</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-[#1E1916]">
            {activeTab === 'overview'
              ? '매장 운영 현황'
              : activeTab === 'orders'
              ? '실시간 주문 관리'
              : '메뉴 및 재고 관리'}
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C81D25] hover:bg-[#A3151C] text-[#FAF6F0] text-sm font-semibold transition-colors whitespace-nowrap min-h-[42px]"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>새 메뉴 등록</span>
        </button>
      </div>

      {/* Main Workspace: Sidebar + Content Viewport */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 items-start">
        {/* Sidebar Navigation */}
        <aside className="bg-white rounded-2xl border border-[#E8DCCB] p-3 flex flex-col justify-between gap-4">
          <nav aria-label="관리자 메뉴" className="flex lg:flex-col gap-1 overflow-x-auto">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1E1916] text-[#FAF6F0]'
                      : 'text-[#5C5048] hover:bg-[#FAF6F0] hover:text-[#1E1916]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.key === 'orders' && stats.activeOrdersCount > 0 && (
                    <span
                      className={`ml-auto font-mono-num text-xs px-1.5 py-0.5 rounded ${
                        active
                          ? 'bg-[#F2B705] text-[#1E1916]'
                          : 'bg-[#FDECEC] text-[#C81D25]'
                      }`}
                    >
                      {stats.activeOrdersCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* LocalStorage Reset Utility */}
          <div className="pt-3 border-t border-[#EDE2D4]">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full flex items-center justify-center lg:justify-start gap-2 px-3.5 py-2 rounded-lg text-xs font-medium text-[#786A60] hover:text-[#C81D25] hover:bg-[#FAF6F0] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>초기 데이터 복원</span>
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E8DCCB] space-y-2">
                <p className="text-xs text-[#4A403A] leading-relaxed">
                  모든 주문 내역을 비우고 12개 기본 메뉴·재고로 초기화할까요?
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="py-1.5 rounded-lg bg-white border border-[#D7C5AE] text-xs font-semibold text-[#4A403A]"
                  >
                    취소
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetAllData();
                      setConfirmReset(false);
                    }}
                    className="py-1.5 rounded-lg bg-[#C81D25] text-xs font-semibold text-white"
                  >
                    초기화
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Viewport */}
        <div className="space-y-6 min-w-0">
          {/* 4-Column KPI Strip (Always visible in overview, compact summary) */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-[#E8DCCB] p-5">
                  <p className="text-xs font-medium text-[#786A60]">총 주문 건수</p>
                  <p className="mt-2 font-mono-num text-2xl sm:text-3xl font-bold text-[#1E1916]">
                    {stats.totalOrders.toLocaleString('ko-KR')}
                    <span className="text-sm font-normal text-[#6B5E55] ml-1">건</span>
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-[#E8DCCB] p-5">
                  <p className="text-xs font-medium text-[#786A60]">총 주문 금액</p>
                  <p className="mt-2 font-mono-num text-2xl sm:text-3xl font-bold text-[#C81D25]">
                    {formatKRW(stats.totalRevenue)}
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-[#E8DCCB] p-5">
                  <p className="text-xs font-medium text-[#786A60]">진행 중 주문</p>
                  <p className="mt-2 font-mono-num text-2xl sm:text-3xl font-bold text-[#B47B00]">
                    {stats.activeOrdersCount}
                    <span className="text-sm font-normal text-[#6B5E55] ml-1">건</span>
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-[#E8DCCB] p-5">
                  <p className="text-xs font-medium text-[#786A60]">품절 · 재고 주의</p>
                  <p className="mt-2 font-mono-num text-2xl sm:text-3xl font-bold text-[#1E1916]">
                    {stats.soldOutOrLowCount}
                    <span className="text-sm font-normal text-[#6B5E55] ml-1">종</span>
                  </p>
                </div>
              </div>

              {/* Overview Split: Recent Orders Queue + Stock Alert */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <section className="xl:col-span-7 bg-white rounded-2xl border border-[#E8DCCB] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#EDE2D4] flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#1E1916]">최근 주문 대기열</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-semibold text-[#C81D25] hover:underline"
                    >
                      전체 주문 관리
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <div className="py-12 px-5 text-center text-sm text-[#6B5E55]">
                      접수된 주문이 아직 없습니다. 주문 화면에서 모의 주문을 접수해 보세요.
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#F2E9DC]">
                      {orders.slice(0, 6).map((order) => {
                        const meta = ORDER_STATUS_META[order.status];
                        return (
                          <li
                            key={order.id}
                            className="px-5 py-4 flex flex-wrap items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono-num text-sm font-bold text-[#1E1916]">
                                  {order.orderNumber}
                                </span>
                                <span className="text-xs text-[#786A60]">
                                  {order.orderType === 'dine-in' ? '매장' : '포장'} ·{' '}
                                  {formatOrderTime(order.createdAt)}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-[#5C5048] truncate max-w-[340px]">
                                {order.items
                                  .map(
                                    (i) =>
                                      `${i.name}${i.options.isSet ? ' 세트' : ''} ×${i.quantity}`
                                  )
                                  .join(', ')}
                              </p>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className={`text-xs font-bold ${meta.textColor}`}>
                                {meta.label}
                              </span>
                              <span className="font-mono-num text-sm font-bold text-[#1E1916]">
                                {formatKRW(order.totalAmount)}
                              </span>
                              {meta.nextStatus && meta.nextActionLabel && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateOrderStatus(order.id, meta.nextStatus!)
                                  }
                                  className="px-3 py-1.5 rounded-lg bg-[#1E1916] hover:bg-[#2E2723] text-[#FAF6F0] text-xs font-semibold transition-colors whitespace-nowrap"
                                >
                                  {meta.nextActionLabel}
                                </button>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>

                <section className="xl:col-span-5 bg-white rounded-2xl border border-[#E8DCCB] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#EDE2D4] flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#1E1916]">재고 · 품절 현황</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('inventory')}
                      className="text-xs font-semibold text-[#C81D25] hover:underline"
                    >
                      재고 조정
                    </button>
                  </div>

                  {lowStockMenus.length === 0 ? (
                    <div className="py-10 px-5 text-center">
                      <p className="text-sm font-semibold text-[#15803D]">
                        모든 메뉴 재고가 충분합니다
                      </p>
                      <p className="mt-1 text-xs text-[#6B5E55]">
                        현재 품절되었거나 재고가 5개 이하인 메뉴가 없습니다.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#F2E9DC]">
                      {lowStockMenus.map((menu) => (
                        <li
                          key={menu.id}
                          className="px-5 py-3.5 flex items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#1E1916]">
                              {menu.name}
                            </p>
                            <p className="text-xs text-[#786A60]">
                              {menu.isSoldOut ? '품절 처리됨' : '재고 부족 주의'} · 남은{' '}
                              <span className="font-mono-num font-semibold text-[#C81D25]">
                                {menu.stock}개
                              </span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleAdjustStock(menu, 10)}
                            className="px-3 py-1.5 rounded-lg border border-[#D7C5AE] bg-[#FAF6F0] hover:bg-[#F4ECE1] text-xs font-semibold text-[#1E1916] whitespace-nowrap"
                          >
                            +10 입고
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </>
          )}

          {/* Orders Management Tab */}
          {activeTab === 'orders' && (
            <section className="bg-white rounded-2xl border border-[#E8DCCB] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#EDE2D4] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => setOrderStatusFilter('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      orderStatusFilter === 'all'
                        ? 'bg-[#1E1916] text-[#FAF6F0]'
                        : 'bg-[#FAF6F0] text-[#5C5048] hover:bg-[#F4ECE1]'
                    }`}
                  >
                    전체 ({orders.length})
                  </button>
                  {ORDER_STATUS_FLOW.map((statusKey) => {
                    const count = orders.filter((o) => o.status === statusKey).length;
                    const active = orderStatusFilter === statusKey;
                    return (
                      <button
                        key={statusKey}
                        type="button"
                        onClick={() => setOrderStatusFilter(statusKey)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#1E1916] text-[#FAF6F0]'
                            : 'bg-[#FAF6F0] text-[#5C5048] hover:bg-[#F4ECE1]'
                        }`}
                      >
                        {ORDER_STATUS_META[statusKey].label} ({count})
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono-num text-xs text-[#6B5E55]">
                  누적 매출 {formatKRW(stats.totalRevenue)}
                </span>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="py-16 text-center text-sm text-[#6B5E55]">
                  해당 상태의 주문 내역이 없습니다.
                </div>
              ) : (
                <div className="divide-y divide-[#EDE2D4]">
                  {filteredOrders.map((order) => {
                    const meta = ORDER_STATUS_META[order.status];
                    return (
                      <div key={order.id} className="p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <span className="font-display font-mono-num text-lg font-bold text-[#1E1916]">
                              {order.orderNumber}
                            </span>
                            <span className="text-xs text-[#6B5E55]">
                              {order.orderType === 'dine-in' ? '매장 식사' : '포장 주문'} ·{' '}
                              <span className="tabular-nums">
                                {formatOrderTime(order.createdAt)}
                              </span>
                            </span>
                            <span className={`text-xs font-bold ${meta.textColor}`}>
                              {meta.label}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label={`${order.orderNumber} 주문 상태 변경`}
                              value={order.status}
                              onChange={(e) =>
                                onUpdateOrderStatus(
                                  order.id,
                                  e.target.value as OrderStatus
                                )
                              }
                              className="px-3 py-1.5 rounded-lg border border-[#D7C5AE] bg-[#FAF6F0] text-xs font-semibold text-[#1E1916]"
                            >
                              {ORDER_STATUS_FLOW.map((st) => (
                                <option key={st} value={st}>
                                  {ORDER_STATUS_META[st].label}
                                </option>
                              ))}
                            </select>

                            {meta.nextStatus && meta.nextActionLabel && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateOrderStatus(order.id, meta.nextStatus!)
                                }
                                className="px-3.5 py-1.5 rounded-lg bg-[#C81D25] hover:bg-[#A3151C] text-[#FAF6F0] text-xs font-semibold transition-colors whitespace-nowrap"
                              >
                                {meta.nextActionLabel}
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="bg-[#FAF6F0] rounded-xl px-4 py-3 space-y-2">
                          {order.items.map((item, idx) => {
                            const opts = formatOptionSummary(item.options);
                            return (
                              <div
                                key={`${item.menuId}-${idx}`}
                                className="flex items-start justify-between gap-4 text-xs sm:text-sm"
                              >
                                <div>
                                  <span className="font-semibold text-[#1E1916]">
                                    {item.name}
                                    {item.options.isSet ? ' 세트' : ''}
                                  </span>{' '}
                                  <span className="font-mono-num text-[#6B5E55]">
                                    × {item.quantity}
                                  </span>
                                  {opts.length > 0 && (
                                    <p className="text-xs text-[#786A60] mt-0.5">
                                      {opts.join(' · ')}
                                    </p>
                                  )}
                                </div>
                                <span className="font-mono-num font-semibold text-[#1E1916] shrink-0">
                                  {formatKRW(item.lineTotal)}
                                </span>
                              </div>
                            );
                          })}
                          <div className="pt-2 border-t border-[#E8DCCB] flex items-center justify-between text-sm">
                            <span className="font-semibold text-[#5C5048]">합계</span>
                            <span className="font-mono-num font-bold text-[#C81D25]">
                              {formatKRW(order.totalAmount)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Menu & Inventory Management Tab */}
          {activeTab === 'inventory' && (
            <section className="bg-white rounded-2xl border border-[#E8DCCB] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#EDE2D4] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {(
                    [
                      { key: 'all', label: `전체 (${menus.length})` },
                      {
                        key: 'burger',
                        label: `햄버거 (${menus.filter((m) => m.category === 'burger').length})`,
                      },
                      {
                        key: 'side',
                        label: `사이드 (${menus.filter((m) => m.category === 'side').length})`,
                      },
                      {
                        key: 'drink',
                        label: `음료 (${menus.filter((m) => m.category === 'drink').length})`,
                      },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setMenuCategoryFilter(cat.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        menuCategoryFilter === cat.key
                          ? 'bg-[#1E1916] text-[#FAF6F0]'
                          : 'bg-[#FAF6F0] text-[#5C5048] hover:bg-[#F4ECE1]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-[#786A60]">
                  가격 클릭 시 빠른 수정 가능
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="border-b border-[#EDE2D4] bg-[#FAF6F0]/70 text-xs font-semibold text-[#6B5E55]">
                      <th className="py-3 pl-5 pr-3">메뉴</th>
                      <th className="py-3 px-3">카테고리</th>
                      <th className="py-3 px-3 text-right">가격</th>
                      <th className="py-3 px-3 text-center">재고 수량</th>
                      <th className="py-3 px-3 text-center">판매 상태</th>
                      <th className="py-3 pl-3 pr-5 text-right">관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2E9DC] text-sm">
                    {filteredMenus.map((menu) => {
                      const isDeleting = confirmDeleteId === menu.id;
                      const isEditingPrice = editingPriceId === menu.id;

                      return (
                        <tr
                          key={menu.id}
                          className="hover:bg-[#FAF6F0]/50 transition-colors"
                        >
                          <td className="py-3 pl-5 pr-3">
                            <div className="flex items-center gap-3">
                              <MenuVisual
                                imageKey={menu.imageKey}
                                customImageUrl={menu.customImageUrl}
                                alt={menu.name}
                                className="w-12 h-9 rounded-lg border border-[#E8DCCB] shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-[#1E1916] truncate max-w-[200px]">
                                  {menu.name}
                                </p>
                                <p className="text-xs text-[#786A60] truncate max-w-[220px]">
                                  {menu.setAvailable ? '단품 · 세트 가능' : '단품 전용'}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-3 text-xs text-[#5C5048] whitespace-nowrap">
                            {CATEGORY_LABELS[menu.category]}
                          </td>

                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            {isEditingPrice ? (
                              <div className="inline-flex items-center gap-1">
                                <input
                                  type="number"
                                  min={100}
                                  step={100}
                                  value={editingPriceValue}
                                  onChange={(e) => setEditingPriceValue(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') commitInlinePrice(menu);
                                    if (e.key === 'Escape') setEditingPriceId(null);
                                  }}
                                  autoFocus
                                  aria-label={`${menu.name} 가격 입력`}
                                  className="w-24 px-2 py-1 text-right font-mono-num text-xs border border-[#C81D25] rounded bg-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => commitInlinePrice(menu)}
                                  className="px-2 py-1 rounded bg-[#1E1916] text-white text-xs font-semibold"
                                >
                                  저장
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPriceId(menu.id);
                                  setEditingPriceValue(String(menu.price));
                                }}
                                title="클릭하여 가격 수정"
                                className="font-mono-num font-semibold text-[#1E1916] hover:text-[#C81D25] underline-offset-4 hover:underline"
                              >
                                {formatKRW(menu.price)}
                              </button>
                            )}
                          </td>

                          <td className="py-3 px-3">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(menu, -1)}
                                disabled={menu.stock <= 0}
                                aria-label={`${menu.name} 재고 1 감소`}
                                className="w-7 h-7 rounded border border-[#E2D5C3] bg-white hover:bg-[#FAF6F0] flex items-center justify-center disabled:opacity-35"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <input
                                type="number"
                                min={0}
                                value={menu.stock}
                                onChange={(e) =>
                                  handleDirectStockInput(menu, e.target.value)
                                }
                                aria-label={`${menu.name} 재고 수량`}
                                className={`w-14 py-1 text-center font-mono-num text-xs font-bold rounded border bg-white ${
                                  menu.stock <= 5
                                    ? 'border-[#C81D25] text-[#C81D25]'
                                    : 'border-[#E2D5C3] text-[#1E1916]'
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(menu, 1)}
                                aria-label={`${menu.name} 재고 1 증가`}
                                className="w-7 h-7 rounded border border-[#E2D5C3] bg-white hover:bg-[#FAF6F0] flex items-center justify-center"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleToggleSoldOut(menu)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                                menu.isSoldOut || menu.stock === 0
                                  ? 'bg-[#FDECEC] border-[#F5B5B8] text-[#C81D25] hover:bg-[#FBD7D9]'
                                  : 'bg-[#ECFDF3] border-[#BBF7D0] text-[#15803D] hover:bg-[#DCFCE7]'
                              }`}
                            >
                              {menu.isSoldOut || menu.stock === 0 ? '품절 (재개)' : '판매 중 (품절)'}
                            </button>
                          </td>

                          <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                            {isDeleting ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2.5 py-1 rounded border border-[#D7C5AE] text-xs font-semibold text-[#5C5048]"
                                >
                                  취소
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteMenu(menu.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2.5 py-1 rounded bg-[#C81D25] text-white text-xs font-semibold"
                                >
                                  삭제 확인
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(menu)}
                                  aria-label={`${menu.name} 수정`}
                                  className="p-2 rounded-lg text-[#5C5048] hover:text-[#1E1916] hover:bg-[#F4ECE1] transition-colors"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(menu.id)}
                                  aria-label={`${menu.name} 삭제`}
                                  className="p-2 rounded-lg text-[#786A60] hover:text-[#C81D25] hover:bg-[#FDECEC] transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Add / Edit Menu Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="menu-form-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-[#1E1916]/60 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-full max-w-[520px] max-h-[90vh] bg-[#FAF6F0] rounded-2xl border border-[#E8DCCB] shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="px-6 py-4 bg-white border-b border-[#E8DCCB] flex items-center justify-between">
                <h2 id="menu-form-title" className="text-lg font-bold text-[#1E1916]">
                  {formState.id ? '메뉴 수정' : '새 메뉴 등록'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="닫기"
                  className="w-9 h-9 rounded-lg hover:bg-[#F4ECE1] flex items-center justify-center text-[#4A403A]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveMenuForm} className="overflow-y-auto p-6 space-y-4">
                {formError && (
                  <div
                    role="alert"
                    className="px-3.5 py-2.5 rounded-lg bg-[#FDECEC] border border-[#F5B5B8] text-xs font-medium text-[#A3151C]"
                  >
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#4A403A] mb-1.5">
                    메뉴 이름 *
                  </label>
                  <input
                    type="text"
                    value={formState.name}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, name: e.target.value }))
                    }
                    placeholder="예: 트러플 머쉬룸 버거"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D7C5AE] text-sm text-[#1E1916]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A403A] mb-1.5">
                      카테고리
                    </label>
                    <select
                      value={formState.category}
                      onChange={(e) => {
                        const cat = e.target.value as MenuCategory;
                        setFormState((s) => ({
                          ...s,
                          category: cat,
                          setAvailable: cat === 'burger',
                          imageKey:
                            cat === 'burger'
                              ? 'burger_classic'
                              : cat === 'side'
                              ? 'side_fries'
                              : 'drink_cola',
                        }));
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D7C5AE] text-sm text-[#1E1916]"
                    >
                      <option value="burger">햄버거</option>
                      <option value="side">사이드</option>
                      <option value="drink">음료</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4A403A] mb-1.5">
                      기본 가격 (원) *
                    </label>
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={formState.price}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, price: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D7C5AE] text-sm font-mono-num text-[#1E1916]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A403A] mb-1.5">
                      재고 수량 *
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formState.stock}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, stock: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D7C5AE] text-sm font-mono-num text-[#1E1916]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4A403A] mb-1.5">
                      기본 이미지 프리셋
                    </label>
                    <select
                      value={formState.imageKey}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          imageKey: e.target.value as ImagePresetKey,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D7C5AE] text-sm text-[#1E1916]"
                    >
                      {(Object.keys(IMAGE_PRESET_LABELS) as ImagePresetKey[]).map((key) => (
                        <option key={key} value={key}>
                          {IMAGE_PRESET_LABELS[key]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A403A] mb-1.5">
                    메뉴 설명
                  </label>
                  <textarea
                    rows={3}
                    value={formState.description}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, description: e.target.value }))
                    }
                    placeholder="메뉴의 특징과 재료를 간단히 설명해 주세요."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D7C5AE] text-sm text-[#1E1916] resize-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-1">
                  {formState.category === 'burger' && (
                    <label className="inline-flex items-center gap-2 text-sm text-[#1E1916] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formState.setAvailable}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, setAvailable: e.target.checked }))
                        }
                        className="w-4 h-4 accent-[#C81D25]"
                      />
                      <span>세트 변경 가능 (+2,500원)</span>
                    </label>
                  )}

                  <label className="inline-flex items-center gap-2 text-sm text-[#1E1916] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formState.isSoldOut}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, isSoldOut: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#C81D25]"
                    />
                    <span>품절 상태로 설정</span>
                  </label>
                </div>

                <div className="pt-4 border-t border-[#E8DCCB] flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-[#D7C5AE] bg-white text-sm font-semibold text-[#4A403A] hover:bg-[#F4ECE1]"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#C81D25] hover:bg-[#A3151C] text-[#FAF6F0] text-sm font-semibold"
                  >
                    {formState.id ? '변경 사항 저장' : '메뉴 등록하기'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
