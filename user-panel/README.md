# User Panel — Talep Portalı

Task Approval System'in çalışan paneli. Kullanıcılar bu panel üzerinden talep oluşturabilir, taleplerinin durumunu takip edebilir ve dashboard üzerinden özet istatistiklerini görüntüleyebilir.

---

## Başlangıç

```bash
npm install
npm run dev              # http://localhost:3000
npm run test             # testleri izleme modunda çalıştır
npm run test:coverage    # coverage raporu üret
npm run build            # production build
```

---

## Git Hooks (Husky)

`npm install` sonrası Husky otomatik aktif olur (root'taki `.husky/` ortak hook dizinini kullanır).

| Hook | Çalışma zamanı | Komut |
|------|----------------|-------|
| `pre-commit` | Her commit öncesi | Her iki panel için `eslint .` |
| `pre-push` | Her push öncesi | Her iki panel için `tsc -b && vite build` |

---

## Test Hesapları

| E-posta | Şifre | Departman |
|---------|-------|-----------|
| user1@test.com | 123456 | Operasyon |
| user2@test.com | 123456 | Satın Alma |
| user3@test.com | 123456 | İK |

---

## Özellikler

| Sayfa | Açıklama |
|-------|----------|
| Dashboard | Bekleyen / onaylanan / reddedilen talep sayıları, öncelik dağılımı, son talep güncellemeleri |
| Taleplerim | Kullanıcının tüm talepleri — durum / öncelik / kategori filtresi, sayfalama, detay modal |
| Talep Oluştur | Başlık (min 5, max 100) + açıklama (min 20) + öncelik + kategori ile yup validasyonlu form |

---

## Teknoloji Stack

- **React 19** + **TypeScript**
- **Redux Toolkit** — auth state (`createAsyncThunk`)
- **RTK Query** — veri çekme, cache, invalidation
- **React Router v7** — routing + `AuthGuard`
- **MSW v2** — mock API (browser + test ortamı)
- **React Hook Form** + **Yup** — form validasyonu
- **SCSS Modules** — bileşen bazlı stillendirme
- **i18next** — TR/EN çoklu dil desteği
- **Vitest** + **Testing Library** — unit + entegrasyon testleri
- **@vitest/coverage-v8** — V8 tabanlı coverage

---

## Testler ve Coverage

```bash
npm run test             # watch modunda çalıştır
npm run test:coverage    # coverage raporu üret (coverage/ klasörüne HTML)
```

### Coverage Özeti

| Metrik | Oran |
|--------|------|
| Statements | 69% |
| Branches | 65% |
| Functions | 66% |
| Lines | 72% |

**15 test dosyası, 99 test** — Vitest + Testing Library

Coverage alanlarına göre dağılım:

| Alan | Kapsam | Notlar |
|------|--------|--------|
| `store/slices/authSlice` | **100%** | Login, logout, session restore |
| `pages/dashboard` | **100%** | Stat kartları, aktivite, chart |
| `pages/create-task` | **94%** | Form validasyonları, submit |
| `features/tasks/TaskTable` | **96%** | Render, skeleton, empty state |
| `features/tasks/TaskDetailModal` | **100%** | Detay alanları, red sebebi |
| `features/dashboard/RecentActivity` | **100%** | Aktivite listesi, boş durum |
| `features/dashboard/PriorityChart` | **100%** | Dağılım gösterimi |
| `hooks/` | **96%** | useTaskList, useToast |
| `pages/my-tasks` | **78%** | Görev listesi, filtreleme |
| `pages/login` | **—** | Auth flow (authSlice testlerinde) |
| `components/ui/Button` | **100%** | Varyantlar, ikonlar, loading |
| `components/ui/Image` | **97%** | Lazy load, fallback |
| `app/router` | **0%** | AuthGuard, Router — entegrasyon seviyesi |
| `components/layout/Sidebar` | **0%** | Layout bileşeni |

> Coverage raporu `coverage/index.html` dosyasında HTML formatında da mevcut.

---

## Proje Yapısı

```
src/
├── app/
│   ├── providers/       # ToastProvider
│   └── router/          # Router, AuthGuard, routes
├── components/
│   ├── layout/          # Sidebar, RootLayout
│   └── ui/              # Button, Badge, Modal, Input, Pagination, Toast, ...
├── features/
│   ├── dashboard/       # StatCard, PriorityChart, RecentActivity
│   └── tasks/           # TaskTable, TaskFilters, TaskDetailModal
├── hooks/               # useTaskList, useDebounce, useToast
├── i18n/
│   └── locales/         # tr.json, en.json
├── mocks/               # MSW handlers, browser worker
├── pages/               # dashboard, my-tasks, create-task, login, not-found
├── store/
│   ├── services/        # RTK Query (task, dashboard API'leri)
│   └── slices/          # authSlice
└── types/               # Task, User, Dashboard tip tanımları
```
