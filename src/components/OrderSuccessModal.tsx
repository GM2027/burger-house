import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ReceiptText } from 'lucide-react';
import { Order } from '../types/burger';
import { formatKRW, formatOptionSummary, formatOrderTime } from '../services/storage';

interface OrderSuccessModalProps {
  order: Order | null;
  onClose: () => void;
  onViewOrders: () => void;
}

export function OrderSuccessModal({
  order,
  onClose,
  onViewOrders,
}: OrderSuccessModalProps) {
  return (
    <AnimatePresence>
      {order && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-success-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1E1916]/65 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[460px] bg-[#FAF6F0] rounded-2xl border border-[#E8DCCB] shadow-2xl overflow-hidden"
          >
            {/* Celebration top stage */}
            <div className="px-6 pt-8 pb-6 bg-white border-b border-[#E8DCCB] text-center">
              <div className="relative w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: [0.85, 1.18, 1], opacity: [0, 0.3, 0] }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-full bg-[#F2B705]"
                />
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                  className="w-16 h-16 rounded-full bg-[#C81D25] flex items-center justify-center shadow-md"
                >
                  <svg
                    viewBox="0 0 36 36"
                    className="w-9 h-9 text-[#FAF6F0]"
                    fill="none"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M9 18.5L15.2 24.5L27.5 12"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ delay: 0.18, duration: 0.38, ease: 'easeOut' }}
                    />
                  </svg>
                </motion.div>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 }}
                className="text-xs font-semibold text-[#C81D25] mb-1"
              >
                주문이 정상 접수되었습니다
              </motion.p>

              <motion.h2
                id="order-success-title"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18 }}
                className="font-display text-4xl font-bold tracking-tight text-[#1E1916] font-mono-num"
              >
                {order.orderNumber}
              </motion.h2>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.25 }}
                className="mt-2 flex items-center justify-center gap-2 text-xs text-[#6B5E55]"
              >
                <span>{order.orderType === 'dine-in' ? '매장 식사' : '포장 주문'}</span>
                <span aria-hidden="true">·</span>
                <span>주문 접수</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatOrderTime(order.createdAt)}</span>
              </motion.div>
            </div>

            {/* Receipt itemized list */}
            <div className="px-6 py-5 max-h-[240px] overflow-y-auto">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5C5048] mb-3">
                <ReceiptText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>주문 요약</span>
              </div>
              <ul className="space-y-2.5">
                {order.items.map((item, idx) => {
                  const opts = formatOptionSummary(item.options);
                  return (
                    <li
                      key={`${item.menuId}-${idx}`}
                      className="flex items-start justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#1E1916]">
                          {item.name}
                          {item.options.isSet ? ' 세트' : ''}{' '}
                          <span className="font-mono-num text-xs text-[#6B5E55]">
                            × {item.quantity}
                          </span>
                        </p>
                        {opts.length > 0 && (
                          <p className="text-xs text-[#786A60] mt-0.5">{opts.join(' · ')}</p>
                        )}
                      </div>
                      <span className="font-mono-num font-semibold text-[#1E1916] shrink-0">
                        {formatKRW(item.lineTotal)}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4 pt-3 border-t border-[#E8DCCB] flex items-baseline justify-between">
                <span className="text-sm font-semibold text-[#4A403A]">총 주문 금액</span>
                <span className="font-mono-num text-lg font-bold text-[#C81D25]">
                  {formatKRW(order.totalAmount)}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="px-6 py-4 bg-white border-t border-[#E8DCCB] grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                className="py-3 px-4 rounded-xl border border-[#D7C5AE] bg-[#FAF6F0] hover:bg-[#F4ECE1] text-[#1E1916] text-sm font-semibold transition-colors"
              >
                계속 주문하기
              </button>
              <button
                type="button"
                onClick={onViewOrders}
                className="py-3 px-4 rounded-xl bg-[#1E1916] hover:bg-[#2E2723] text-[#FAF6F0] text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>주문 현황 보기</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
