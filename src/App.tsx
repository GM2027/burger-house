import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CartItem,
  CartItemOptions,
  MenuItem,
  Order,
  OrderStatus,
  OrderType,
} from './types/burger';
import {
  calculateUnitPrice,
  createCartFingerprint,
  loadCart,
  loadMenus,
  loadOrders,
  resetAllLocalData,
  saveCart,
  saveMenus,
  saveOrders,
  STORAGE_KEYS,
  submitOrderTransaction,
} from './services/storage';
import { AppRoute, Navbar } from './components/Navbar';
import { StorefrontView } from './components/StorefrontView';
import { OrdersView } from './components/OrdersView';
import { AdminDashboard } from './components/AdminDashboard';
import { OptionModal } from './components/OptionModal';
import { CartDrawer } from './components/CartPanel';
import { OrderSuccessModal } from './components/OrderSuccessModal';

function parseHashRoute(): AppRoute {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash === '/orders' || hash.startsWith('/orders?')) return 'orders';
  if (hash === '/admin' || hash.startsWith('/admin?')) return 'admin';
  return 'store';
}

function routeToHash(route: AppRoute): string {
  if (route === 'orders') return '#/orders';
  if (route === 'admin') return '#/admin';
  return '#/';
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>(() => parseHashRoute());
  const [menus, setMenus] = useState<MenuItem[]>(() => loadMenus());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [orderType, setOrderType] = useState<OrderType>('dine-in');

  // Interactive modals / drawers
  const [selectedMenuState, setSelectedMenuState] = useState<{
    menu: MenuItem;
    asSet: boolean;
  } | null>(null);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync URL hash navigation (prevents 404 on refresh in GitHub Pages)
  useEffect(() => {
    const onHashChange = () => {
      setActiveRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Cross-tab LocalStorage sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.MENUS) setMenus(loadMenus());
      if (e.key === STORAGE_KEYS.ORDERS) setOrders(loadOrders());
      if (e.key === STORAGE_KEYS.CART) setCart(loadCart());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const navigate = useCallback((route: AppRoute) => {
    const targetHash = routeToHash(route);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Persist cart changes
  const updateCart = useCallback((updater: (prev: CartItem[]) => CartItem[]) => {
    setCart((prev) => {
      const next = updater(prev);
      saveCart(next);
      return next;
    });
  }, []);

  // Toast auto-dismiss
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  // Add item to cart (merge identical option fingerprints)
  const handleAddToCart = useCallback(
    (menu: MenuItem, quantity: number, options: CartItemOptions) => {
      setCartError(null);
      const fingerprint = createCartFingerprint(menu.id, options);
      const unitPrice = calculateUnitPrice(menu.price, options);

      updateCart((prev) => {
        const existingIndex = prev.findIndex((i) => i.cartItemId === fingerprint);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            basePrice: menu.price,
            unitPrice,
            quantity: updated[existingIndex].quantity + quantity,
          };
          return updated;
        }
        return [
          ...prev,
          {
            cartItemId: fingerprint,
            menuId: menu.id,
            name: menu.name,
            imageKey: menu.imageKey,
            customImageUrl: menu.customImageUrl,
            basePrice: menu.price,
            unitPrice,
            quantity,
            options,
          },
        ];
      });

      setToastMessage(
        `${menu.name}${options.isSet ? ' 세트' : ''} ${quantity}개를 장바구니에 담았습니다.`
      );
    },
    [updateCart]
  );

  const handleUpdateCartQty = useCallback(
    (cartItemId: string, delta: number) => {
      setCartError(null);
      updateCart((prev) => {
        const target = prev.find((i) => i.cartItemId === cartItemId);
        if (!target) return prev;

        if (delta > 0) {
          const menu = menus.find((m) => m.id === target.menuId);
          const totalForMenu = prev
            .filter((i) => i.menuId === target.menuId)
            .reduce((sum, i) => sum + i.quantity, 0);
          if (!menu || totalForMenu + delta > menu.stock) {
            setCartError(
              `'${target.name}'의 최대 주문 가능 재고(${menu?.stock ?? 0}개)에 도달했습니다.`
            );
            return prev;
          }
        }

        const nextQty = target.quantity + delta;
        if (nextQty <= 0) {
          return prev.filter((i) => i.cartItemId !== cartItemId);
        }
        return prev.map((i) =>
          i.cartItemId === cartItemId ? { ...i, quantity: nextQty } : i
        );
      });
    },
    [menus, updateCart]
  );

  const handleRemoveCartItem = useCallback(
    (cartItemId: string) => {
      setCartError(null);
      updateCart((prev) => prev.filter((i) => i.cartItemId !== cartItemId));
    },
    [updateCart]
  );

  const handleClearCart = useCallback(() => {
    setCartError(null);
    updateCart(() => []);
  }, [updateCart]);

  const handleSubmitOrder = useCallback(() => {
    setCartError(null);
    const result = submitOrderTransaction(menus, cart, orderType);
    if (!result.ok || !result.order || !result.updatedMenus) {
      setCartError(result.error ?? '주문 처리 중 오류가 발생했습니다.');
      return;
    }

    setMenus(result.updatedMenus);
    setOrders(loadOrders());
    setCart([]);
    setIsCartDrawerOpen(false);
    setCompletedOrder(result.order);
  }, [menus, cart, orderType]);

  // Admin handlers
  const handleUpdateOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus) => {
      setOrders((prev) => {
        const next = prev.map((o) =>
          o.id === orderId ? { ...o, status: nextStatus } : o
        );
        saveOrders(next);
        return next;
      });
    },
    []
  );

  const handleAddMenu = useCallback((newMenuData: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...newMenuData,
      id: `menu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setMenus((prev) => {
      const next = [...prev, newItem];
      saveMenus(next);
      return next;
    });
    setToastMessage(`'${newItem.name}' 메뉴가 등록되었습니다.`);
  }, []);

  const handleUpdateMenu = useCallback(
    (updatedMenu: MenuItem) => {
      setMenus((prev) => {
        const next = prev.map((m) => (m.id === updatedMenu.id ? updatedMenu : m));
        saveMenus(next);
        return next;
      });
      // Keep cart prices and labels synced with updated menu info
      updateCart((prev) =>
        prev.map((item) => {
          if (item.menuId !== updatedMenu.id) return item;
          return {
            ...item,
            name: updatedMenu.name,
            basePrice: updatedMenu.price,
            unitPrice: calculateUnitPrice(updatedMenu.price, item.options),
            imageKey: updatedMenu.imageKey,
            customImageUrl: updatedMenu.customImageUrl,
          };
        })
      );
    },
    [updateCart]
  );

  const handleDeleteMenu = useCallback(
    (menuId: string) => {
      setMenus((prev) => {
        const next = prev.filter((m) => m.id !== menuId);
        saveMenus(next);
        return next;
      });
      updateCart((prev) => prev.filter((item) => item.menuId !== menuId));
      setToastMessage('메뉴가 삭제되었습니다.');
    },
    [updateCart]
  );

  const handleResetAllData = useCallback(() => {
    const reset = resetAllLocalData();
    setMenus(reset.menus);
    setOrders(reset.orders);
    setCart(reset.cart);
    setCartError(null);
    setToastMessage('초기 메뉴와 주문 데이터가 복원되었습니다.');
  }, []);

  const alreadyInCartForSelected = useMemo(() => {
    if (!selectedMenuState) return 0;
    return cart
      .filter((i) => i.menuId === selectedMenuState.menu.id)
      .reduce((sum, i) => sum + i.quantity, 0);
  }, [cart, selectedMenuState]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#1E1916]">
      <Navbar
        activeRoute={activeRoute}
        onNavigate={navigate}
        cartItemCount={totalCartCount}
        onOpenCart={() => setIsCartDrawerOpen(true)}
      />

      <main className="flex-1">
        {activeRoute === 'store' && (
          <StorefrontView
            menus={menus}
            cart={cart}
            orderType={orderType}
            onOrderTypeChange={setOrderType}
            onSelectMenu={(menu, asSet) => setSelectedMenuState({ menu, asSet })}
            onUpdateCartQty={handleUpdateCartQty}
            onRemoveCartItem={handleRemoveCartItem}
            onClearCart={handleClearCart}
            onSubmitOrder={handleSubmitOrder}
            cartError={cartError}
          />
        )}

        {activeRoute === 'orders' && (
          <OrdersView orders={orders} onGoToStore={() => navigate('store')} />
        )}

        {activeRoute === 'admin' && (
          <AdminDashboard
            menus={menus}
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onAddMenu={handleAddMenu}
            onUpdateMenu={handleUpdateMenu}
            onDeleteMenu={handleDeleteMenu}
            onResetAllData={handleResetAllData}
          />
        )}
      </main>

      <footer className="border-t border-[#E8DCCB] bg-[#F4ECE1]/60">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B5E55]">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-sm text-[#C81D25]">
              BURGER HOUSE
            </span>
            <span aria-hidden="true">·</span>
            <span>브라우저 LocalStorage 기반 정적 주문 실습 웹 앱</span>
          </div>
          <p>실제 결제 및 개인정보 수집을 수행하지 않습니다.</p>
        </div>
      </footer>

      {/* Option Customization Modal */}
      <OptionModal
        menu={selectedMenuState?.menu ?? null}
        defaultAsSet={selectedMenuState?.asSet ?? false}
        alreadyInCartQty={alreadyInCartForSelected}
        onClose={() => setSelectedMenuState(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        open={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
        cart={cart}
        menus={menus}
        orderType={orderType}
        onOrderTypeChange={setOrderType}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onSubmitOrder={handleSubmitOrder}
        errorMessage={cartError}
      />

      {/* Animated Order Completion Modal */}
      <OrderSuccessModal
        order={completedOrder}
        onClose={() => setCompletedOrder(null)}
        onViewOrders={() => {
          setCompletedOrder(null);
          navigate('orders');
        }}
      />

      {/* Non-intrusive Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-xl bg-[#1E1916] text-[#FAF6F0] text-xs sm:text-sm font-medium shadow-lg flex items-center gap-3 max-w-[92vw]"
          >
            <span className="truncate">{toastMessage}</span>
            {activeRoute === 'store' && totalCartCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setToastMessage(null);
                  setIsCartDrawerOpen(true);
                }}
                className="text-[#F2B705] font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                장바구니 보기
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
