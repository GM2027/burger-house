# BURGER HOUSE – 햄버거 주문 및 매장 관리 웹 앱

**BURGER HOUSE**는 프리미엄 수제버거 프랜차이즈 스타일의 주문 화면과 매장 관리자 대시보드를 제공하는 **정적 웹 애플리케이션(Static Web App)** 입니다.  
React, TypeScript, Vite, Tailwind CSS로 구현되었으며, **백엔드 서버나 외부 데이터베이스 없이 브라우저 내부 `LocalStorage`만으로 동작**하여 GitHub Pages에 바로 배포할 수 있습니다.

> **안내**: 본 앱은 학습 및 실습 목적의 정적 웹 앱입니다. 실제 서버 API가 아닌 **브라우저 내부 저장소(`LocalStorage`)** 를 사용하며, 실제 결제 및 개인정보 수집을 수행하지 않습니다.

---

## 주요 기능

### 1. 고객 주문 화면 (`#/`)
- **카테고리 분류**: `전체`, `햄버거`, `세트`, `사이드`, `음료` 탭 및 실시간 검색
- **12종 기본 메뉴**: 클래식 버거(5,500원), 치즈버거(6,000원), 더블 패티 버거(8,500원), 치킨버거(6,500원), 베이컨 버거(7,500원), 불고기버거(5,000원), 감자튀김(2,500원), 치킨너겟(3,500원), 어니언링(3,000원), 콜라(2,000원), 사이다(2,000원), 오렌지주스(2,500원)
- **상세 커스터마이징**:
  - 단품 / 세트 선택 (세트 변경 시 **+2,500원**, 감자튀김 + 음료 포함)
  - 토핑 추가: 치즈(+700원), 패티(+2,000원), 베이컨(+1,200원)
  - 재료 제외: 피클 제외, 양파 제외
- **장바구니 & 주문 접수**:
  - 수량 변경, 항목 삭제, 총 주문 금액 자동 계산
  - `매장 식사` / `포장 주문` 선택
  - 순차 주문번호 발급(`BH-101`, `BH-102`...) 및 모의 주문 완료 애니메이션

### 2. 주문 조회 화면 (`#/orders`)
- 주문번호 및 메뉴명으로 주문 검색
- 4단계 실시간 조리 상태 표시 (`주문 접수` → `조리 중` → `조리 완료` → `수령 완료`)

### 3. 관리자 대시보드 (`#/admin`)
- **운영 통계**: 총 주문 건수, 총 주문 금액, 진행 중 주문 수, 품절/재고 주의 현황
- **주문 처리**: 상태별 필터링 및 `주문 접수 → 조리 중 → 조리 완료 → 수령 완료` 상태 전환
- **메뉴 및 재고 관리**:
  - 메뉴 등록, 수정, 삭제
  - 가격 변경(클릭 인라인 수정 및 모달 수정)
  - 메뉴별 재고 증감 및 직접 입력, 품절 처리 토글
  - 주문 접수 시 재고 자동 차감 및 재고 0 도달 시 자동 품절 전환
  - 초기 데이터 복원 기능

---

## 데이터 모델 및 주문 처리 로직

### 브라우저 내부 저장소 (`LocalStorage`)
모든 데이터는 외부 API 서버가 아닌 브라우저의 `localStorage`에 저장되므로, **같은 브라우저에서 새로고침하더라도 메뉴, 재고, 장바구니, 주문 내역, 조리 상태가 그대로 유지**됩니다.

- `burger_house_menus_v1`: 메뉴 목록 (`id`, `name`, `description`, `price`, `category`, `setAvailable`, `stock`, `isSoldOut`, `imageKey`)
- `burger_house_orders_v1`: 주문 내역 (`id`, `orderNumber`, `createdAt`, `orderType`, `status`, `items`, `totalAmount`)
- `burger_house_cart_v1`: 장바구니 항목 (`cartItemId`, `menuId`, `basePrice`, `unitPrice`, `quantity`, `options`)
- `burger_house_order_seq_v1`: 주문번호 발급 시퀀스

### 주문 처리 흐름
1. 장바구니에 담긴 동일 메뉴의 수량을 합산해 현재 `LocalStorage` 메뉴의 품절 여부 및 잔여 재고를 검증합니다.
2. 검증을 통과하면 주문 본품 수량만큼 재고를 차감하고, 세트 주문 시 감자튀김 및 선택 음료 재고도 함께 차감합니다. 재고가 `0`이 되면 자동으로 품절(`isSoldOut: true`) 처리됩니다.
3. 주문 시점의 가격과 옵션을 스냅샷으로 저장하고 주문번호를 발급한 뒤, 장바구니를 비우고 완료 애니메이션을 표시합니다.

보다 자세한 요구사항과 데이터 구조는 [`docs/PRD.md`](./docs/PRD.md)에서 확인할 수 있습니다.

---

## 기술 스택 및 폴더 구조

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Motion, Lucide React
- **Storage**: Browser `window.localStorage` (No Backend / No External DB)
- **Routing**: Hash 기반 라우팅 (`#/`, `#/orders`, `#/admin`)으로 GitHub Pages 새로고침 404 방지

```text
├── .github/workflows/deploy.yml   # GitHub Pages 자동 빌드 및 배포 워크플로
├── docs/PRD.md                    # 제품 요구사항 정의서
├── src/
│   ├── assets/images/             # 사실적인 버거 제품 사진 에셋
│   ├── components/                # 주문, 옵션 모달, 장바구니, 완료 모달, 주문 조회, 관리자 대시보드
│   ├── data/                      # 12종 초기 메뉴 데이터 및 미디어 임포트
│   ├── services/storage.ts        # LocalStorage 저장 및 주문/재고 차감 트랜잭션 로직
│   └── types/burger.ts            # TypeScript 도메인 타입 및 상수 정의
├── vite.config.ts                 # base: './' 상대 경로 빌드 설정
└── README.md
```

---

## 로컬 실행 및 빌드

```bash
# 1. 의존성 설치
npm install

# 2. 개발 서버 실행
npm run dev

# 3. 정적 배포용 프로덕션 빌드 (dist/ 폴더 생성)
npm run build
```

---

## GitHub Pages 배포 방법

본 저장소에는 `vite.config.ts`의 `base: './'` 설정과 `.github/workflows/deploy.yml` 워크플로가 포함되어 있습니다.

1. 이 프로젝트를 GitHub 저장소에 Push 합니다(`main` 브랜치 기준).
2. GitHub 저장소의 **Settings → Pages** 메뉴로 이동합니다.
3. **Build and deployment → Source**를 **GitHub Actions**로 선택합니다.
4. `main` 브랜치에 Push될 때마다 자동으로 `npm run build`가 실행되어 `dist/` 정적 파일이 GitHub Pages에 배포됩니다.
