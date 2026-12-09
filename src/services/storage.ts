import { INITIAL_MENUS } from '../data/initialMenus';
import {
  ADDON_LIST,
  CartItem,
  CartItemOptions,
  EXCLUDE_LIST,
  MenuItem,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  OrderType,
  SET_DRINK_LIST,
  SET_UPGRADE_PRICE,
} from '../types/burger';

export const STORAGE_KEYS = {
  MENUS: 'burger_house_menus_v1',
  ORDERS: 'burger_house_orders_v1',
  CART: 'burger_house_cart_v1',
  ORDER_SEQ: 'burger_house_order_seq_v1',
} as const;

function safeReadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

function safeWriteJSON<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or unavailable; ignore gracefully in static demo
  }
}

export function loadMenus(): MenuItem[] {
  const stored = safeReadJSON<MenuItem[] | null>(STORAGE_KEYS.MENUS, null);
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    safeWriteJSON(STORAGE_KEYS.MENUS, INITIAL_MENUS);
    return INITIAL_MENUS;
  }
  return stored;
}

export function saveMenus(menus: MenuItem[]): void {
  safeWriteJSON(STORAGE_KEYS.MENUS, menus);
}

export function loadOrders(): Order[] {
  const stored = safeReadJSON<Order[] | null>(STORAGE_KEYS.ORDERS, null);
  if (!stored || !Array.isArray(stored)) {
    return [];
  }
  return stored;
}

export function saveOrders(orders: Order[]): void {
  safeWriteJSON(STORAGE_KEYS.ORDERS, orders);
}

export function loadCart(): CartItem[] {
  const stored = safeReadJSON<CartItem[] | null>(STORAGE_KEYS.CART, null);
  if (!stored || !Array.isArray(stored)) {
    return [];
  }
  return stored;
}

export function saveCart(cart: CartItem[]): void {
  safeWriteJSON(STORAGE_KEYS.CART, cart);
}

export function nextOrderNumber(): string {
  const current = safeReadJSON<number>(STORAGE_KEYS.ORDER_SEQ, 100);
  const next = typeof current === 'number' && Number.isFinite(current) ? current + 1 : 101;
  safeWriteJSON(STORAGE_KEYS.ORDER_SEQ, next);
  return `BH-${next}`;
}

export function calculateUnitPrice(basePrice: number, options: CartItemOptions): number {
  let total = basePrice;
  if (options.isSet) {
    total += SET_UPGRADE_PRICE;
  }
  for (const addonKey of options.addons) {
    const found = ADDON_LIST.find((a) => a.key === addonKey);
    if (found) total += found.price;
  }
  return total;
}

export function formatKRW(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`;
}

export function formatOptionSummary(options: CartItemOptions): string[] {
  const parts: string[] = [];
  if (options.isSet) {
    const drink = SET_DRINK_LIST.find((d) => d.key === options.setDrink)?.label ?? '콜라';
    parts.push(`세트 (감자튀김 + ${drink})`);
  }
  for (const addonKey of options.addons) {
    const found = ADDON_LIST.find((a) => a.key === addonKey);
    if (found) parts.push(`${found.label} +${found.price.toLocaleString('ko-KR')}원`);
  }
  for (const exKey of options.excludes) {
    const found = EXCLUDE_LIST.find((e) => e.key === exKey);
    if (found) parts.push(found.label);
  }
  return parts;
}

export function createCartFingerprint(menuId: string, options: CartItemOptions): string {
  const addons = [...options.addons].sort().join(',');
  const excludes = [...options.excludes].sort().join(',');
  const drink = options.isSet ? options.setDrink ?? 'cola' : 'none';
  return `${menuId}|set:${options.isSet}|drink:${drink}|add:${addons}|ex:${excludes}`;
}

export interface SubmitOrderResult {
  ok: boolean;
  error?: string;
  order?: Order;
  updatedMenus?: MenuItem[];
}

export function submitOrderTransaction(
  menus: MenuItem[],
  cart: CartItem[],
  orderType: OrderType
): SubmitOrderResult {
  if (cart.length === 0) {
    return { ok: false, error: '장바구니가 비어 있습니다.' };
  }

  // Aggregate required main stock per menuId across all cart lines
  const requiredByMenuId = new Map<string, number>();
  for (const item of cart) {
    const prev = requiredByMenuId.get(item.menuId) ?? 0;
    requiredByMenuId.set(item.menuId, prev + item.quantity);
  }

  // Validate availability & stock
  for (const [menuId, neededQty] of requiredByMenuId.entries()) {
    const menu = menus.find((m) => m.id === menuId);
    if (!menu) {
      return {
        ok: false,
        error: '장바구니에 삭제된 메뉴가 포함되어 있습니다. 장바구니를 확인해 주세요.',
      };
    }
    if (menu.isSoldOut || menu.stock <= 0) {
      return {
        ok: false,
        error: `'${menu.name}' 메뉴가 품절되어 주문할 수 없습니다.`,
      };
    }
    if (menu.stock < neededQty) {
      return {
        ok: false,
        error: `'${menu.name}' 재고가 부족합니다. (남은 수량: ${menu.stock}개)`,
      };
    }
  }

  // Compute side/drink deductions for set upgrades (soft deduction, clamped at 0)
  const setComponentDeductions = new Map<string, number>();
  for (const item of cart) {
    if (item.options.isSet) {
      setComponentDeductions.set(
        'side-fries',
        (setComponentDeductions.get('side-fries') ?? 0) + item.quantity
      );
      const drinkMenuId =
        SET_DRINK_LIST.find((d) => d.key === item.options.setDrink)?.menuId ?? 'drink-cola';
      setComponentDeductions.set(
        drinkMenuId,
        (setComponentDeductions.get(drinkMenuId) ?? 0) + item.quantity
      );
    }
  }

  // Apply stock deductions
  const updatedMenus: MenuItem[] = menus.map((menu) => {
    const directQty = requiredByMenuId.get(menu.id) ?? 0;
    const setQty = setComponentDeductions.get(menu.id) ?? 0;
    const totalDeduct = directQty + setQty;
    if (totalDeduct === 0) return menu;

    const nextStock = Math.max(0, menu.stock - totalDeduct);
    return {
      ...menu,
      stock: nextStock,
      isSoldOut: nextStock === 0 ? true : menu.isSoldOut,
    };
  });

  // Build immutable order snapshot with current menu prices
  const snapshots: OrderItemSnapshot[] = cart.map((item) => {
    const currentMenu = menus.find((m) => m.id === item.menuId);
    const basePrice = currentMenu ? currentMenu.price : item.basePrice;
    const unitPrice = calculateUnitPrice(basePrice, item.options);
    return {
      menuId: item.menuId,
      name: currentMenu ? currentMenu.name : item.name,
      basePrice,
      unitPrice,
      quantity: item.quantity,
      options: {
        ...item.options,
        addons: [...item.options.addons],
        excludes: [...item.options.excludes],
      },
      lineTotal: unitPrice * item.quantity,
    };
  });

  const totalAmount = snapshots.reduce((sum, line) => sum + line.lineTotal, 0);
  const orderNumber = nextOrderNumber();

  const newOrder: Order = {
    id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    orderNumber,
    createdAt: new Date().toISOString(),
    orderType,
    status: 'received' as OrderStatus,
    items: snapshots,
    totalAmount,
  };

  const existingOrders = loadOrders();
  const nextOrders = [newOrder, ...existingOrders];

  saveMenus(updatedMenus);
  saveOrders(nextOrders);
  saveCart([]);

  return {
    ok: true,
    order: newOrder,
    updatedMenus,
  };
}

export function resetAllLocalData(): { menus: MenuItem[]; orders: Order[]; cart: CartItem[] } {
  saveMenus(INITIAL_MENUS);
  saveOrders([]);
  saveCart([]);
  safeWriteJSON(STORAGE_KEYS.ORDER_SEQ, 100);
  return {
    menus: INITIAL_MENUS,
    orders: [],
    cart: [],
  };
}

export function formatOrderTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('ko-KR', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return isoString;
  }
}
