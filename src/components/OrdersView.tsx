import { useMemo, useState } from 'react';
import { Check, ClipboardList, Search } from 'lucide-react';
import {
  Order,
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
} from '../types/burger';
import { formatKRW, formatOptionSummary, formatOrderTime } from '../services/storage';

interface OrdersViewProps {
  orders: Order[];
  onGoToStore: () => void;
}

type OrderFilterMode = 'all' | 'active' | 'completed';

export function OrdersView({ orders, onGoToStore }: OrdersViewProps) {
  const [filterMode, setFilterMode] = useState<OrderFilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (filterMode === 'active' && order.status === 'completed') return false;
      if (filterMode === 'completed' && order.status !== 'completed') return false;
      if (q) {
        const matchNumber = order.orderNumber.toLowerCase().includes(q);
        const matchItem = order.items.some((item) =>
          item.name.toLowerCase().includes(q)
        );
        return matchNumber || matchItem;
      }
      return true;
    });
  }, [orders, filterMode, searchQuery]);

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E8DCCB]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1916]">주문 조회</h1>
          <p className="mt-1 text-sm text-[#5C5048]">
            발급된 주문번호와 실시간 조리 진행 상태를 확인할 수 있습니다.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#6B5E55]">
          <span className="tabular-nums">총 {orders.length}건 저장됨</span>
          <span aria-hidden="true">·</span>
          <span>브라우저 LocalStorage 유지</span>
        </div>
      </div>

      {/* Filter bar */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#F4ECE1] rounded-xl self-start">
          {(
            [
              { key: 'all', label: '전체 주문' },
              { key: 'active', label: '진행 중' },
              { key: 'completed', label: '수령 완료' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilterMode(tab.key)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                filterMode === tab.key
                  ? 'bg-white text-[#1E1916] shadow-xs'
                  : 'text-[#6B5E55] hover:text-[#1E1916]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-4 h-4 text-[#8C7E73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="주문번호(예: BH-101) 또는 메뉴"
            aria-label="주문 내역 검색"
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-[#E2D5C3] text-sm text-[#1E1916] placeholder:text-[#9A8C80] focus:border-[#C81D25] focus:outline-none min-h-[40px]"
          />
        </div>
      </div>

      {/* Order list */}
      {orders.length === 0 ? (
        <div className="mt-8 py-16 px-6 bg-white rounded-2xl border border-[#E8DCCB] text-center">
          <ClipboardList
            className="w-10 h-10 mx-auto text-[#C7B7A3] mb-3"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <h2 className="text-base font-bold text-[#1E1916]">아직 접수된 주문이 없습니다</h2>
          <p className="mt-1 text-sm text-[#6B5E55]">
            메뉴 화면에서 버거를 주문하면 발급된 주문번호와 조리 현황이 이곳에 표시됩니다.
          </p>
          <button
            type="button"
            onClick={onGoToStore}
            className="mt-5 px-5 py-2.5 rounded-xl bg-[#C81D25] hover:bg-[#A3151C] text-[#FAF6F0] text-sm font-semibold transition-colors"
          >
            메뉴 주문하러 가기
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="mt-8 py-12 px-6 bg-white rounded-2xl border border-[#E8DCCB] text-center">
          <p className="text-sm font-medium text-[#5C5048]">
            조건에 일치하는 주문 내역이 없습니다.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {filteredOrders.map((order) => {
            const statusMeta = ORDER_STATUS_META[order.status];
            return (
              <article
                key={order.id}
                className="bg-white rounded-2xl border border-[#E8DCCB] overflow-hidden"
              >
                {/* Header */}
                <div className="px-5 sm:px-6 py-4 bg-[#FAF6F0]/70 border-b border-[#EDE2D4] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-display font-mono-num text-xl font-bold text-[#1E1916]">
                      {order.orderNumber}
                    </span>
                    <div className="flex items-center gap-2 text-xs text-[#6B5E55]">
                      <span>{order.orderType === 'dine-in' ? '매장 식사' : '포장 주문'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatOrderTime(order.createdAt)}</span>
                    </div>
                  </div>

                  <span className={`text-sm font-bold ${statusMeta.textColor}`}>
                    {statusMeta.label}
                  </span>
                </div>

                {/* 4-Step Progress Bar */}
                <div className="px-5 sm:px-6 py-5 border-b border-[#F2E9DC]">
                  <div className="grid grid-cols-4 gap-2">
                    {ORDER_STATUS_FLOW.map((stepKey, idx) => {
                      const stepInfo = ORDER_STATUS_META[stepKey];
                      const isDone = idx < statusMeta.stepIndex;
                      const isCurrent = idx === statusMeta.stepIndex;

                      return (
                        <div key={stepKey} className="flex flex-col items-center text-center">
                          <div className="w-full flex items-center">
                            <div
                              className={`h-1 flex-1 rounded-full ${
                                idx === 0
                                  ? 'bg-transparent'
                                  : idx <= statusMeta.stepIndex
                                  ? 'bg-[#C81D25]'
                                  : 'bg-[#E8DCCB]'
                              }`}
                            />
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                                isDone
                                  ? 'bg-[#C81D25] text-[#FAF6F0]'
                                  : isCurrent
                                  ? 'bg-[#F2B705] text-[#1E1916] ring-4 ring-[#F2B705]/25'
                                  : 'bg-[#F4ECE1] text-[#8C7E73]'
                              }`}
                            >
                              {isDone ? (
                                <Check className="w-4 h-4" aria-hidden="true" />
                              ) : (
                                <span className="font-mono-num">{idx + 1}</span>
                              )}
                            </div>
                            <div
                              className={`h-1 flex-1 rounded-full ${
                                idx === ORDER_STATUS_FLOW.length - 1
                                  ? 'bg-transparent'
                                  : idx < statusMeta.stepIndex
                                  ? 'bg-[#C81D25]'
                                  : 'bg-[#E8DCCB]'
                              }`}
                            />
                          </div>
                          <span
                            className={`mt-2 text-xs whitespace-nowrap ${
                              isCurrent
                                ? 'font-bold text-[#1E1916]'
                                : isDone
                                ? 'font-medium text-[#5C5048]'
                                : 'text-[#8C7E73]'
                            }`}
                          >
                            {stepInfo.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-xs text-center text-[#6B5E55]">
                    {statusMeta.shortDesc}
                  </p>
                </div>

                {/* Items & Total */}
                <div className="px-5 sm:px-6 py-4">
                  <ul className="divide-y divide-[#F4ECE1]">
                    {order.items.map((item, idx) => {
                      const opts = formatOptionSummary(item.options);
                      return (
                        <li
                          key={`${item.menuId}-${idx}`}
                          className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4 text-sm"
                        >
                          <div>
                            <p className="font-medium text-[#1E1916]">
                              {item.name}
                              {item.options.isSet ? ' 세트' : ''}{' '}
                              <span className="font-mono-num text-xs text-[#6B5E55]">
                                × {item.quantity}
                              </span>
                            </p>
                            {opts.length > 0 && (
                              <p className="text-xs text-[#786A60] mt-0.5">
                                {opts.join(' · ')}
                              </p>
                            )}
                          </div>
                          <span className="font-mono-num font-semibold text-[#1E1916] shrink-0">
                            {formatKRW(item.lineTotal)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-3.5 pt-3 border-t border-[#EDE2D4] flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-[#5C5048]">총 주문 금액</span>
                    <span className="font-mono-num text-base font-bold text-[#C81D25]">
                      {formatKRW(order.totalAmount)}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
