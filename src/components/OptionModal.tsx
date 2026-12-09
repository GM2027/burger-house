import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ADDON_LIST,
  AddonKey,
  CartItemOptions,
  CATEGORY_LABELS,
  EXCLUDE_LIST,
  ExcludeKey,
  MenuItem,
  SET_DRINK_LIST,
  SET_UPGRADE_PRICE,
  SetDrinkKey,
} from '../types/burger';
import { calculateUnitPrice, formatKRW } from '../services/storage';
import { MenuVisual } from './MenuVisual';

interface OptionModalProps {
  menu: MenuItem | null;
  defaultAsSet: boolean;
  alreadyInCartQty: number;
  onClose: () => void;
  onAddToCart: (menu: MenuItem, quantity: number, options: CartItemOptions) => void;
}

export function OptionModal({
  menu,
  defaultAsSet,
  alreadyInCartQty,
  onClose,
  onAddToCart,
}: OptionModalProps) {
  const [isSet, setIsSet] = useState(false);
  const [setDrink, setSetDrink] = useState<SetDrinkKey>('cola');
  const [addons, setAddons] = useState<AddonKey[]>([]);
  const [excludes, setExcludes] = useState<ExcludeKey[]>([]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (menu) {
      setIsSet(menu.setAvailable && defaultAsSet);
      setSetDrink('cola');
      setAddons([]);
      setExcludes([]);
      setQuantity(1);
    }
  }, [menu, defaultAsSet]);

  useEffect(() => {
    if (!menu) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menu, onClose]);

  const remainingAddable = menu ? Math.max(0, menu.stock - alreadyInCartQty) : 0;

  const toggleAddon = (key: AddonKey) => {
    setAddons((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const toggleExclude = (key: ExcludeKey) => {
    setExcludes((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const currentOptions: CartItemOptions = {
    isSet,
    setDrink: isSet ? setDrink : undefined,
    addons,
    excludes,
  };

  const unitPrice = menu ? calculateUnitPrice(menu.price, currentOptions) : 0;
  const totalPrice = unitPrice * quantity;

  const handleConfirm = () => {
    if (!menu || remainingAddable <= 0) return;
    onAddToCart(menu, Math.min(quantity, remainingAddable), currentOptions);
    onClose();
  };

  return (
    <AnimatePresence>
      {menu && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="option-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1E1916]/60 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full sm:max-w-[540px] max-h-[92vh] bg-[#FAF6F0] sm:rounded-2xl rounded-t-2xl border border-[#E8DCCB] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header image + close */}
            <div className="relative shrink-0">
              <MenuVisual
                imageKey={menu.imageKey}
                customImageUrl={menu.customImageUrl}
                alt={menu.name}
                className="w-full aspect-[16/9]"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="옵션 창 닫기"
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-[#1E1916]/75 hover:bg-[#1E1916] text-[#FAF6F0] flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable options body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#786A60] mb-1">
                  <span>{CATEGORY_LABELS[menu.category]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">남은 재고 {menu.stock}개</span>
                  {alreadyInCartQty > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums text-[#C81D25]">
                        장바구니에 {alreadyInCartQty}개 담김
                      </span>
                    </>
                  )}
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <h2
                    id="option-modal-title"
                    className="text-xl font-bold text-[#1E1916]"
                  >
                    {menu.name}
                  </h2>
                  <span className="font-mono-num text-lg font-bold text-[#1E1916] shrink-0">
                    {formatKRW(menu.price)}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-[#5C5048] leading-relaxed">
                  {menu.description}
                </p>
              </div>

              {/* Single vs Set selection */}
              {menu.setAvailable && (
                <section className="pt-4 border-t border-[#E8DCCB]">
                  <h3 className="text-sm font-semibold text-[#1E1916] mb-3">
                    구성 선택
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setIsSet(false)}
                      className={`text-left p-3.5 rounded-xl border transition-colors ${
                        !isSet
                          ? 'bg-white border-[#C81D25] ring-1 ring-[#C81D25]'
                          : 'bg-[#F4ECE1]/60 border-[#E8DCCB] hover:border-[#C7B7A3]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#1E1916]">단품</span>
                        <span className="font-mono-num text-xs text-[#6B5E55]">+0원</span>
                      </div>
                      <p className="mt-1 text-xs text-[#6B5E55]">버거 단품 구성</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsSet(true)}
                      className={`text-left p-3.5 rounded-xl border transition-colors ${
                        isSet
                          ? 'bg-white border-[#C81D25] ring-1 ring-[#C81D25]'
                          : 'bg-[#F4ECE1]/60 border-[#E8DCCB] hover:border-[#C7B7A3]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#1E1916]">세트</span>
                        <span className="font-mono-num text-xs font-semibold text-[#C81D25]">
                          +{SET_UPGRADE_PRICE.toLocaleString('ko-KR')}원
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#6B5E55]">감자튀김 + 음료 포함</p>
                    </button>
                  </div>

                  {isSet && (
                    <div className="mt-4">
                      <p className="text-xs font-medium text-[#5C5048] mb-2">
                        세트 음료 선택 (추가 금액 없음)
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {SET_DRINK_LIST.map((drink) => {
                          const active = setDrink === drink.key;
                          return (
                            <button
                              key={drink.key}
                              type="button"
                              onClick={() => setSetDrink(drink.key)}
                              className={`py-2.5 px-3 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                                active
                                  ? 'bg-[#1E1916] text-[#FAF6F0] border-[#1E1916]'
                                  : 'bg-white text-[#4A403A] border-[#E8DCCB] hover:border-[#C7B7A3]'
                              }`}
                            >
                              {drink.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Burger customization: Addons & Excludes */}
              {menu.category === 'burger' && (
                <>
                  <section className="pt-4 border-t border-[#E8DCCB]">
                    <div className="flex items-baseline justify-between mb-3">
                      <h3 className="text-sm font-semibold text-[#1E1916]">토핑 추가</h3>
                      <span className="text-xs text-[#786A60]">중복 선택 가능</span>
                    </div>
                    <div className="space-y-2">
                      {ADDON_LIST.map((addon) => {
                        const checked = addons.includes(addon.key);
                        return (
                          <button
                            key={addon.key}
                            type="button"
                            onClick={() => toggleAddon(addon.key)}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-colors ${
                              checked
                                ? 'bg-white border-[#C81D25]'
                                : 'bg-white/60 border-[#E8DCCB] hover:bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${
                                  checked
                                    ? 'bg-[#C81D25] border-[#C81D25] text-white'
                                    : 'border-[#C7B7A3] bg-white'
                                }`}
                              >
                                {checked && <Check className="w-3.5 h-3.5" />}
                              </span>
                              <span className="text-sm font-medium text-[#1E1916]">
                                {addon.label}
                              </span>
                            </div>
                            <span className="font-mono-num text-sm text-[#5C5048]">
                              +{addon.price.toLocaleString('ko-KR')}원
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section className="pt-4 border-t border-[#E8DCCB]">
                    <div className="flex items-baseline justify-between mb-3">
                      <h3 className="text-sm font-semibold text-[#1E1916]">재료 제외</h3>
                      <span className="text-xs text-[#786A60]">무료 옵션</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {EXCLUDE_LIST.map((ex) => {
                        const checked = excludes.includes(ex.key);
                        return (
                          <button
                            key={ex.key}
                            type="button"
                            onClick={() => toggleExclude(ex.key)}
                            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border transition-colors ${
                              checked
                                ? 'bg-white border-[#1E1916]'
                                : 'bg-white/60 border-[#E8DCCB] hover:bg-white'
                            }`}
                          >
                            <span
                              className={`w-5 h-5 rounded flex items-center justify-center border transition-colors shrink-0 ${
                                checked
                                  ? 'bg-[#1E1916] border-[#1E1916] text-white'
                                  : 'border-[#C7B7A3] bg-white'
                              }`}
                            >
                              {checked && <Check className="w-3.5 h-3.5" />}
                            </span>
                            <span className="text-sm font-medium text-[#1E1916] whitespace-nowrap">
                              {ex.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </>
              )}

              {/* Quantity stepper */}
              <section className="pt-4 border-t border-[#E8DCCB] flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-[#1E1916]">수량</h3>
                  {remainingAddable === 0 && (
                    <p className="text-xs text-[#C81D25] mt-0.5">
                      현재 재고만큼 이미 장바구니에 담겨 있습니다.
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="수량 감소"
                    className="w-10 h-10 rounded-lg border border-[#D7C5AE] bg-white flex items-center justify-center text-[#1E1916] hover:bg-[#F4ECE1] disabled:opacity-40 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono-num text-base font-bold w-8 text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, remainingAddable), q + 1))
                    }
                    disabled={quantity >= remainingAddable}
                    aria-label="수량 증가"
                    className="w-10 h-10 rounded-lg border border-[#D7C5AE] bg-white flex items-center justify-center text-[#1E1916] hover:bg-[#F4ECE1] disabled:opacity-40 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </section>
            </div>

            {/* Contiguous purchase CTA footer */}
            <div className="shrink-0 px-5 sm:px-6 py-4 bg-white border-t border-[#E8DCCB]">
              <button
                type="button"
                onClick={handleConfirm}
                disabled={remainingAddable <= 0}
                className="w-full py-3.5 px-6 rounded-xl bg-[#C81D25] hover:bg-[#A3151C] disabled:bg-[#C7B7A3] text-[#FAF6F0] font-semibold text-sm sm:text-base flex items-center justify-between transition-colors min-h-[48px]"
              >
                <span>
                  {remainingAddable <= 0 ? '추가 가능한 재고 없음' : '장바구니 담기'}
                </span>
                <span className="font-mono-num font-bold">
                  {formatKRW(totalPrice)}
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
