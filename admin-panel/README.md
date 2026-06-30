# Admin Panel

Task Approval System'in yönetici paneli. Yöneticiler bu panel üzerinden çalışan taleplerini inceleyip onaylayabilir veya reddedebilir.

---

## Başlangıç

```bash
npm install
npm run dev              # http://localhost:3001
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

| E-posta | Şifre | Rol |
|---------|-------|-----|
| admin@test.com | admin123 | Admin |
| moderator@test.com | mod123 | Moderator |
| viewer@test.com | viewer123 | Viewer |

---

## Özellikler

| Sayfa | Admin | Moderator | Viewer |
|-------|-------|-----------|--------|
| Dashboard | ✅ | ✅ | ✅ |
| Bekleyen Talepler (görüntüleme) | ✅ | ✅ | ✅ |
| Talep Onaylama / Reddetme | ✅ | ✅ | — |
| Tüm Talepler | ✅ | ✅ | — |
| Kullanıcı Yönetimi | ✅ | — | — |

---

## Teknoloji Stack

- **React 19** + **TypeScript**
- **Redux Toolkit** — auth state (`createAsyncThunk`)
- **RTK Query** — veri çekme, cache, invalidation
- **React Router v7** — routing + rol bazlı `AuthGuard`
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
| Statements | 64% |
| Branches | 63% |
| Functions | 60% |
| Lines | 65% |

**14 test dosyası, 98 test** — Vitest + Testing Library

Coverage alanlarına göre dağılım:

| Alan | Kapsam | Notlar |
|------|--------|--------|
| `store/slices/authSlice` | **100%** | Login, logout, session restore |
| `features/tasks/RejectModal` | **100%** | Form validasyonu, submit |
| `features/tasks/TaskTable` | **92%** | Render, skeleton, approve/reject butonları |
| `features/users/UserTable` | **94%** | Listeleme, düzenle/sil butonları |
| `hooks/` | **96%** | useTaskList, useToast |
| `pages/pending-tasks` | **83%** | Görev listesi, filtreleme, onay/red flow |
| `pages/users` | **63%** | Kullanıcı listesi, CRUD modal akışları |
| `features/users/UserFormModal` | **72%** | Oluşturma ve düzenleme formları |
| `components/ui/Button` | **100%** | Varyantlar, ikonlar, loading |
| `components/ui/Image` | **97%** | Lazy load, fallback |
| `pages/dashboard` | **0%** | Test yazılmadı |
| `pages/all-tasks` | **0%** | Test yazılmadı |
| `features/dashboard/*` | **0%** | StatCard, PriorityChart, RecentActivity |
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
│   ├── tasks/           # TaskTable, TaskFilters, ApproveModal, RejectModal, TaskDetailModal
│   └── users/           # UserTable, UserFormModal, DeleteUserModal
├── hooks/               # useTaskList, useDebounce, useToast
├── i18n/
│   └── locales/         # tr.json, en.json
├── mocks/               # MSW handlers, browser worker
├── pages/               # dashboard, pending-tasks, all-tasks, users, login, not-found
├── store/
│   ├── services/        # RTK Query (task, users, dashboard API'leri)
│   └── slices/          # authSlice
└── types/               # Task, AdminUser, Dashboard tip tanımları
```
