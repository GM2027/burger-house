import { Minus, Plus, ShoppingBag, Trash2, Utensils, Package, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CartItem, MenuItem, OrderType } from '../types/burger';
import { formatKRW, formatOptionSummary } from '../services/storage';

interface CartContentProps {
  cart: CartItem[];
  menus: MenuItem[];
  orderType: OrderType;
  onOrderTypeChange: (type: OrderType) => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onSubmitOrder: () => void;
  errorMessage: string | null;
}

export function CartContent({
  cart,
  menus,
  orderType,
  onOrderTypeChange,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onSubmitOrder,
  errorMessage,
}: CartContentProps) {
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const getStockForMenu = (menuId: string) => {
    const found = menus.find((m) => m.id === menuId);
    return found ? found.stock : 0;
  };

  const getTotalInCartForMenu = (menuId: string) => {
    return cart
      .filter((item) => item.menuId === menuId)
      .reduce((sum, item) => sum + item.quantity, 0);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Order type selector: Dine-in vs Takeout */}
      <div className="px-5 pt-5 pb-4 border-b border-[#E8DCCB]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-[#1E1916]">
            주문 내역
            {totalCount > 0 && (
              <span className="ml-2 font-mono-num text-sm font-semibold text-[#C81D25]">
                {totalCount}개
              </span>
            )}
          </h2>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              className="text-xs text-[#786A60] hover:text-[#C81D25] transition-colors"
            >
              전체 비우기
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="식사 방식 선택"
          className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F4ECE1]"
        >
          <button
            type="button"
            onClick={() => onOrderTypeChange('dine-in')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              orderType === 'dine-in'
                ? 'bg-white text-[#1E1916] shadow-xs'
                : 'text-[#6B5E55] hover:text-[#1E1916]'
            }`}
          >
            <Utensils className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>매장 식사</span>
          </button>
          <button
            type="button"
            onClick={() => onOrderTypeChange('takeout')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              orderType === 'takeout'
                ? 'bg-white text-[#1E1916] shadow-xs'
                : 'text-[#6B5E55] hover:text-[#1E1916]'
            }`}
          >
            <Package className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>포장 주문</span>
          </button>
        </div>
      </div>

      {/* Itemized list */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {cart.length === 0 ? (
          <div className="py-12 text-center">
            <ShoppingBag
              className="w-9 h-9 mx-auto text-[#C7B7A3] mb-3"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-[#4A403A]">장바구니가 비어 있습니다</p>
            <p className="mt-1 text-xs text-[#786A60]">
              원하는 버거와 사이드 메뉴를 선택해 담아 보세요.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#EDE2D4]">
            {cart.map((item) => {
              const optionSummary = formatOptionSummary(item.options);
              const maxStock = getStockForMenu(item.menuId);
              const totalForMenu = getTotalInCartForMenu(item.menuId);
              const canIncrement = totalForMenu < maxStock;

              return (
                <li key={item.cartItemId} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1E1916] truncate">
                        {item.name}
                        {item.options.isSet ? ' 세트' : ''}
                      </p>
                      {optionSummary.length > 0 && (
                        <p className="mt-1 text-xs text-[#786A60] leading-relaxed">
                          {optionSummary.join(' · ')}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.cartItemId)}
                      aria-label={`${item.name} 삭제`}
                      className="p-1.5 text-[#8C7E73] hover:text-[#C81D25] transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#E2D5C3] rounded-lg bg-[#FAF6F0]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartItemId, -1)}
                        aria-label="수량 1 감소"
                        className="w-8 h-8 flex items-center justify-center text-[#4A403A] hover:text-[#1E1916] transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono-num text-xs font-bold w-7 text-center text-[#1E1916]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartItemId, 1)}
                        disabled={!canIncrement}
                        aria-label="수량 1 증가"
                        className="w-8 h-8 flex items-center justify-center text-[#4A403A] hover:text-[#1E1916] disabled:opacity-35 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-mono-num text-sm font-bold text-[#1E1916]">
                      {formatKRW(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Footer summary & submit */}
      <div className="px-5 py-4 border-t border-[#E8DCCB] bg-[#FAF6F0]/70 space-y-3">
        {errorMessage && (
          <div
            role="alert"
            className="px-3.5 py-2.5 rounded-lg bg-[#FDECEC] border border-[#F5B5B8] text-xs font-medium text-[#A3151C]"
          >
            {errorMessage}
          </div>
        )}

        <div className="flex items-baseline justify-between">
          <span className="text-sm font-medium text-[#5C5048]">총 주문 금액</span>
          <span className="font-mono-num text-xl font-bold text-[#1E1916]">
            {formatKRW(totalAmount)}
          </span>
        </div>

        <button
          type="button"
          onClick={onSubmitOrder}
          disabled={cart.length === 0}
          className="w-full py-3.5 px-5 rounded-xl bg-[#C81D25] hover:bg-[#A3151C] disabled:bg-[#CFC2B2] text-[#FAF6F0] text-sm font-bold transition-colors min-h-[48px]"
        >
          {cart.length === 0
            ? '메뉴를 담아 주세요'
            : `${orderType === 'dine-in' ? '매장' : '포장'} 주문하기 · ${formatKRW(totalAmount)}`}
        </button>

        <p className="text-[11px] text-[#786A60] text-center leading-normal">
          실습용 모의 주문입니다. 실제 결제 및 개인정보 수집은 진행되지 않습니다.
        </p>
      </div>
    </div>
  );
}

interface CartDrawerProps extends CartContentProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose, ...contentProps }: CartDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="장바구니"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1E1916]/55 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[400px] h-full bg-white shadow-2xl border-l border-[#E8DCCB] flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8DCCB] bg-[#FAF6F0]">
              <span className="font-display text-lg font-bold tracking-tight text-[#C81D25]">
                BURGER HOUSE
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="장바구니 닫기"
                className="w-9 h-9 rounded-lg hover:bg-[#EDE2D4] flex items-center justify-center text-[#1E1916] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <CartContent {...contentProps} />
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
