# Task Approval System

Çalışanların görev talebi oluşturduğu ve yöneticilerin bu talepleri inceleyip onayladığı iki panelden oluşan bir uygulama.

```
case-study/
├── admin-panel/     # Yönetici paneli — port 3001
├── user-panel/      # Çalışan paneli — port 3000
├── mock-data.json   # Her iki panel için ortak mock veri
└── README.md
```

---

## Kurulum ve Çalıştırma

### Admin Panel

```bash
cd admin-panel
npm install
npm run dev        # http://localhost:3001
npm run test       # testleri çalıştır
```

### User Panel

```bash
cd user-panel
npm install
npm run dev        # http://localhost:3000
npm run test       # testleri çalıştır
```

---

## Test Hesapları

### Admin Panel

| E-posta | Şifre | Rol | Yetkiler |
|---------|-------|-----|----------|
| admin@test.com | admin123 | Admin | Tüm yetkiler + kullanıcı yönetimi |
| moderator@test.com | mod123 | Moderator | Görüntüleme + onay/red |
| viewer@test.com | viewer123 | Viewer | Yalnızca görüntüleme |

### User Panel

| E-posta | Şifre | Departman |
|---------|-------|-----------|
| user1@test.com | 123456 | Operasyon |
| user2@test.com | 123456 | Satın Alma |
| user3@test.com | 123456 | İK |

---

## Kullanılan Teknolojiler

| Katman | Teknoloji |
|--------|-----------|
| UI | React 19, TypeScript |
| State | Redux Toolkit, RTK Query |
| Routing | React Router v7 |
| Mock API | MSW (Mock Service Worker) v2 |
| Form | React Hook Form + Yup |
| Stil | SCSS Modules |
| i18n | i18next + react-i18next |
| Test | Vitest + Testing Library |
| Build | Vite 8 |

---

## Mimari Kararlar

### RTK Query — `createAsyncThunk` yerine

Spec'te `createAsyncThunk` belirtilmiş olsa da veri katmanı RTK Query ile kuruldu. Tercih sebebi: RTK Query, cache yönetimi, loading/error state'leri ve tag-based invalidation'ı otomatik hallediyor. Approve/reject işlemi sonrası görev listesi ve dashboard istatistiklerinin otomatik yenilenmesi bu sayede sağlanıyor. Auth işlemi ise `createAsyncThunk` ile ayrı tutuldu — login state Redux slice'ında yönetiliyor.

### Auth Header — Axios interceptor yerine `prepareHeaders`

RTK Query'nin `prepareHeaders` callback'i Redux store'a doğrudan erişebildiğinden token'ı güvenli şekilde ekliyor. Axios client yalnızca login endpoint'i için kullanılıyor ve 401 durumunda otomatik logout + yönlendirme yapıyor.

### MSW (Mock Service Worker)

JSON Server yerine MSW kullanıldı. MSW, HTTP seviyesinde intercept yaptığı için gerçek API davranışını daha doğru simüle ediyor: JWT benzeri token doğrulama, rol kontrolü (Viewer'ın approve edemeyeceği), pagination, filtreleme, arama ve in-memory state — hepsi handler'larda uygulandı. Sayfa yenilenmeden yapılan approve/reject işlemleri session boyunca kalıcı.

User panel handler'ları kullanıcı odaklıdır: her endpoint token'dan kullanıcı kimliğini çözümler ve yalnızca o kullanıcıya ait verileri döner.

> **Not:** MSW state in-memory'de tutulur. Sayfa yenilendiğinde tüm onay/red işlemleri sıfırlanır ve görevler `mock-data.json`'daki başlangıç durumuna döner. Bu, gerçek bir backend olmadığı için beklenen davranıştır.

### Feature-Based Klasör Yapısı

Her domain kendi bileşenlerini kapsüllüyor. Sayfalar yalnızca orchestration yapıyor — veriyi çek, state'i birleştir, feature bileşenlerine ilet.

**Admin Panel:**
```
features/
├── dashboard/   # StatCard, PriorityChart, RecentActivity
├── tasks/       # TaskTable, TaskFilters, ApproveModal, RejectModal, TaskDetailModal
└── users/       # UserTable, UserFormModal, DeleteUserModal
```

**User Panel:**
```
features/
├── dashboard/   # StatCard, PriorityChart, RecentActivity
└── tasks/       # TaskTable, TaskFilters, TaskDetailModal
```

### Dil-Agnostik Kategori Kodları

Mock data ve TypeScript tiplerinde kategori değerleri Türkçe string yerine semantik kod olarak tutuluyor (`technical-support`, `leave-request`, `purchase`, `other`). UI katmanı bu kodları `t('tasks.categories.technical-support')` ile çeviriyor. Bu yaklaşım backend uyumluluğunu ve dil bağımsızlığını sağlıyor.

### Rol Bazlı Erişim (Admin Panel)

İki seviyede uygulandı:

1. **Route guard** — `AuthGuard` bileşeni `requiredRole` prop'u alıyor. `/all-tasks` Admin+Moderator, `/users` yalnızca Admin erişilebilir; yetkisiz erişimde `/` yönlendirilir.
2. **UI seviyesi** — Sidebar'da Viewer rolünün erişemeyeceği menü öğeleri gösterilmiyor. Onayla/Reddet butonları Viewer için `disabled` ve tooltip ile açıklama içeriyor.

---

## Uygulanan Bonus Özellikler

- **Çoklu dil desteği (TR/EN)** — Her iki panel; tüm metinler i18next üzerinden, dil seçimi `localStorage`'da kalıcı
- **Testler** — Admin panel: 98 test / User panel: 98 test (Vitest + Testing Library); bileşen, hook, slice ve sayfa/entegrasyon testleri

---

## Bilinen Eksikler

- E2E test yok
- Dark/Light tema uygulanmadı
