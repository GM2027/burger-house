export type MenuCategory = 'burger' | 'side' | 'drink';

export type StoreCategoryFilter = 'all' | 'burger' | 'set' | 'side' | 'drink';

export type OrderType = 'dine-in' | 'takeout';

export type OrderStatus = 'received' | 'preparing' | 'ready' | 'completed';

export type AddonKey = 'cheese' | 'patty' | 'bacon';

export type ExcludeKey = 'pickle' | 'onion';

export type SetDrinkKey = 'cola' | 'cider' | 'orange';

export type ImagePresetKey =
  | 'burger_classic'
  | 'burger_cheese'
  | 'burger_double'
  | 'burger_chicken'
  | 'burger_bacon'
  | 'burger_bulgogi'
  | 'side_fries'
  | 'side_nuggets'
  | 'side_onion_rings'
  | 'drink_cola'
  | 'drink_cider'
  | 'drink_orange';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  setAvailable: boolean;
  stock: number;
  isSoldOut: boolean;
  imageKey: ImagePresetKey;
  customImageUrl?: string;
  featured?: boolean;
}

export interface CartItemOptions {
  isSet: boolean;
  setDrink?: SetDrinkKey;
  addons: AddonKey[];
  excludes: ExcludeKey[];
}

export interface CartItem {
  cartItemId: string;
  menuId: string;
  name: string;
  imageKey: ImagePresetKey;
  customImageUrl?: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  options: CartItemOptions;
}

export interface OrderItemSnapshot {
  menuId: string;
  name: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  options: CartItemOptions;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  orderType: OrderType;
  status: OrderStatus;
  items: OrderItemSnapshot[];
  totalAmount: number;
}

export const SET_UPGRADE_PRICE = 2500;

export const ADDON_LIST: { key: AddonKey; label: string; price: number }[] = [
  { key: 'cheese', label: '치즈 추가', price: 700 },
  { key: 'patty', label: '패티 추가', price: 2000 },
  { key: 'bacon', label: '베이컨 추가', price: 1200 },
];

export const EXCLUDE_LIST: { key: ExcludeKey; label: string }[] = [
  { key: 'pickle', label: '피클 제외' },
  { key: 'onion', label: '양파 제외' },
];

export const SET_DRINK_LIST: { key: SetDrinkKey; label: string; menuId: string }[] = [
  { key: 'cola', label: '콜라', menuId: 'drink-cola' },
  { key: 'cider', label: '사이다', menuId: 'drink-cider' },
  { key: 'orange', label: '오렌지주스', menuId: 'drink-orange' },
];

export const CATEGORY_LABELS: Record<MenuCategory, string> = {
  burger: '햄버거',
  side: '사이드',
  drink: '음료',
};

export const STORE_FILTER_TABS: { key: StoreCategoryFilter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'burger', label: '햄버거' },
  { key: 'set', label: '세트' },
  { key: 'side', label: '사이드' },
  { key: 'drink', label: '음료' },
];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    shortDesc: string;
    stepIndex: number;
    nextStatus: OrderStatus | null;
    nextActionLabel: string | null;
    textColor: string;
    dotColor: string;
    surfaceBg: string;
  }
> = {
  received: {
    label: '주문 접수',
    shortDesc: '주문이 매장에 정상 접수되었습니다.',
    stepIndex: 0,
    nextStatus: 'preparing',
    nextActionLabel: '조리 시작',
    textColor: 'text-[#B47B00]',
    dotColor: 'bg-[#E5A00D]',
    surfaceBg: 'bg-[#FFF8E6]',
  },
  preparing: {
    label: '조리 중',
    shortDesc: '그릴에서 신선한 재료로 조리하고 있습니다.',
    stepIndex: 1,
    nextStatus: 'ready',
    nextActionLabel: '조리 완료',
    textColor: 'text-[#C81D25]',
    dotColor: 'bg-[#C81D25]',
    surfaceBg: 'bg-[#FDECEC]',
  },
  ready: {
    label: '조리 완료',
    shortDesc: '픽업 카운터에서 음식을 수령해 주세요.',
    stepIndex: 2,
    nextStatus: 'completed',
    nextActionLabel: '수령 완료',
    textColor: 'text-[#15803D]',
    dotColor: 'bg-[#16A34A]',
    surfaceBg: 'bg-[#ECFDF3]',
  },
  completed: {
    label: '수령 완료',
    shortDesc: '수령이 완료된 주문입니다.',
    stepIndex: 3,
    nextStatus: null,
    nextActionLabel: null,
    textColor: 'text-[#6B5E55]',
    dotColor: 'bg-[#8C7E73]',
    surfaceBg: 'bg-[#F4ECE1]',
  },
};

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'received',
  'preparing',
  'ready',
  'completed',
];

export const IMAGE_PRESET_LABELS: Record<ImagePresetKey, string> = {
  burger_classic: '클래식 버거 사진',
  burger_cheese: '치즈버거 사진',
  burger_double: '더블 패티 버거 사진',
  burger_chicken: '치킨버거 사진',
  burger_bacon: '베이컨 버거 사진',
  burger_bulgogi: '불고기버거 사진',
  side_fries: '감자튀김 일러스트',
  side_nuggets: '치킨너겟 일러스트',
  side_onion_rings: '어니언링 일러스트',
  drink_cola: '콜라 일러스트',
  drink_cider: '사이다 일러스트',
  drink_orange: '오렌지주스 일러스트',
};
