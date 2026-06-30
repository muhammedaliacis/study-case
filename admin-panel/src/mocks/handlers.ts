import { http, HttpResponse, delay } from 'msw';
import mockData from '../../../mock-data.json';

const db = {
  users: [...mockData.users],
  adminUsers: [...mockData.adminUsers],
  tasks: [...mockData.tasks] as Task[],
};

export function resetDb() {
  db.users = [...mockData.users];
  db.adminUsers = [...mockData.adminUsers];
  db.tasks = [...mockData.tasks] as Task[];
}

type Priority = 'low' | 'normal' | 'high' | 'urgent';
type TaskStatus = 'pending' | 'approved' | 'rejected';

interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  category: string;
  status: TaskStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

function generateToken(id: string) {
  return btoa(`${id}:${Date.now()}`);
}

function getTokenFromHeader(request: Request): string | null {
  const auth = request.headers.get('Authorization') ?? '';
  const token = auth.replace('Bearer ', '').trim();
  return token || null;
}

function getAdminFromToken(request: Request) {
  const token = getTokenFromHeader(request);
  if (!token) return null;
  try {
    const [id] = atob(token).split(':');
    return db.adminUsers.find((u) => u.id === id) ?? null;
  } catch {
    return null;
  }
}

function paginate<T>(items: T[], page: number, limit: number) {
  const start = (page - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    total: items.length,
    page,
    limit,
    totalPages: Math.ceil(items.length / limit),
  };
}

const SIMULATED_TODAY = '2026-06-23';

function isToday(dateStr: string) {
  return dateStr.startsWith(SIMULATED_TODAY);
}

export const handlers = [

  http.post('/api/auth/login', async ({ request }) => {
    await delay(400);
    const { email, password } = await request.json() as { email: string; password: string };

    const user = db.adminUsers.find(
      (u) => u.email === email && u.password === password
    );

    if (!user) {
      return HttpResponse.json(
        { message: 'E-posta veya şifre hatalı.' },
        { status: 401 }
      );
    }

    const { password: _pw, ...safeUser } = user;
    const token = generateToken(user.id);

    return HttpResponse.json({ user: safeUser, token });
  }),

  http.get('/api/tasks', async ({ request }) => {
    await delay(300);

    const admin = getAdminFromToken(request);
    if (!admin) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });

    const url = new URL(request.url);
    const status    = url.searchParams.get('status') as TaskStatus | 'all' | null;
    const priority  = url.searchParams.get('priority');
    const category  = url.searchParams.get('category');
    const search    = url.searchParams.get('search')?.toLowerCase() ?? '';
    const sortOrder = (url.searchParams.get('sortOrder') ?? 'desc') as 'asc' | 'desc';
    const page      = Number(url.searchParams.get('page') ?? 1);
    const limit     = Number(url.searchParams.get('limit') ?? 10);

    let filtered = [...db.tasks];

    if (status && status !== 'all')     filtered = filtered.filter((t) => t.status === status);
    if (priority && priority !== 'all') filtered = filtered.filter((t) => t.priority === priority);
    if (category && category !== 'all') filtered = filtered.filter((t) => t.category === category);
    if (search) {
      filtered = filtered.filter((t) => {
        const user = db.users.find((u) => u.id === t.createdBy);
        return (
          t.title.toLowerCase().includes(search) ||
          user?.name.toLowerCase().includes(search)
        );
      });
    }

    const withUser = filtered.map((t) => ({
      ...t,
      createdByName: db.users.find((u) => u.id === t.createdBy)?.name ?? t.createdBy,
    }));

    withUser.sort((a, b) => {
      const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortOrder === 'asc' ? diff : -diff;
    });

    return HttpResponse.json(paginate(withUser, page, limit));
  }),

  http.get('/api/tasks/:id', async ({ request, params }) => {
    await delay(200);

    const admin = getAdminFromToken(request);
    if (!admin) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });

    const task = db.tasks.find((t) => t.id === params.id);
    if (!task) return HttpResponse.json({ message: 'Talep bulunamadı.' }, { status: 404 });

    return HttpResponse.json({
      ...task,
      createdByName: db.users.find((u) => u.id === task.createdBy)?.name ?? task.createdBy,
    });
  }),

  http.patch('/api/tasks/:id/approve', async ({ request, params }) => {
    await delay(350);

    const admin = getAdminFromToken(request);
    if (!admin) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });
    if (admin.role === 'Viewer') {
      return HttpResponse.json({ message: 'Bu işlem için yetkiniz yok.' }, { status: 403 });
    }

    const idx = db.tasks.findIndex((t) => t.id === params.id);
    if (idx === -1) return HttpResponse.json({ message: 'Talep bulunamadı.' }, { status: 404 });
    if (db.tasks[idx].status !== 'pending') {
      return HttpResponse.json({ message: 'Yalnızca bekleyen talepler onaylanabilir.' }, { status: 409 });
    }

    const now = new Date().toISOString();
    db.tasks[idx] = {
      ...db.tasks[idx],
      status: 'approved',
      reviewedBy: admin.id,
      reviewedAt: now,
      updatedAt: now,
    };

    return HttpResponse.json(db.tasks[idx]);
  }),

  http.patch('/api/tasks/:id/reject', async ({ request, params }) => {
    await delay(350);

    const admin = getAdminFromToken(request);
    if (!admin) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });
    if (admin.role === 'Viewer') {
      return HttpResponse.json({ message: 'Bu işlem için yetkiniz yok.' }, { status: 403 });
    }

    const { rejectionReason } = await request.json() as { rejectionReason: string };
    if (!rejectionReason?.trim()) {
      return HttpResponse.json({ message: 'Red sebebi zorunludur.' }, { status: 400 });
    }

    const idx = db.tasks.findIndex((t) => t.id === params.id);
    if (idx === -1) return HttpResponse.json({ message: 'Talep bulunamadı.' }, { status: 404 });
    if (db.tasks[idx].status !== 'pending') {
      return HttpResponse.json({ message: 'Yalnızca bekleyen talepler reddedilebilir.' }, { status: 409 });
    }

    const now = new Date().toISOString();
    db.tasks[idx] = {
      ...db.tasks[idx],
      status: 'rejected',
      rejectionReason,
      reviewedBy: admin.id,
      reviewedAt: now,
      updatedAt: now,
    };

    return HttpResponse.json(db.tasks[idx]);
  }),

  http.get('/api/dashboard/stats', async ({ request }) => {
    await delay(250);

    const admin = getAdminFromToken(request);
    if (!admin) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });

    const pendingTotal = db.tasks.filter((t) => t.status === 'pending').length;
    const approvedToday = db.tasks.filter(
      (t) => t.status === 'approved' && t.reviewedAt && isToday(t.reviewedAt)
    ).length;
    const rejectedToday = db.tasks.filter(
      (t) => t.status === 'rejected' && t.reviewedAt && isToday(t.reviewedAt)
    ).length;

    const priorityDistribution = db.tasks
      .filter((t) => t.status === 'pending')
      .reduce<Record<string, number>>(
        (acc, t) => ({ ...acc, [t.priority]: (acc[t.priority] ?? 0) + 1 }),
        { low: 0, normal: 0, high: 0, urgent: 0 }
      );

    return HttpResponse.json({ pendingTotal, approvedToday, rejectedToday, priorityDistribution });
  }),

  http.get('/api/dashboard/recent-activity', async ({ request }) => {
    await delay(250);
  
    const admin = getAdminFromToken(request);
    if (!admin) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });
  
    const recentActivity = db.tasks
      .filter((t) =>
        (t.status === 'approved' || t.status === 'rejected') &&
        t.reviewedAt &&
        isToday(t.reviewedAt)
      )
      .sort((a, b) => new Date(b.reviewedAt!).getTime() - new Date(a.reviewedAt!).getTime())
      .map((t) => {
        const reviewer = db.adminUsers.find((u) => u.id === t.reviewedBy);
        return {
          taskId: t.id,
          taskTitle: t.title,
          status: t.status as 'approved' | 'rejected',
          reviewedBy: reviewer?.name ?? t.reviewedBy ?? '',
          reviewedAt: t.reviewedAt!,
        };
      });
  
    return HttpResponse.json({ data: recentActivity });
  }),
  
  http.get('/api/admin/users', async ({ request }) => {
    await delay(300);

    const admin = getAdminFromToken(request);
    if (!admin) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });
    if (admin.role !== 'Admin') {
      return HttpResponse.json({ message: 'Bu sayfaya erişim yetkiniz yok.' }, { status: 403 });
    }

    return HttpResponse.json(db.adminUsers.map(({ password: _pw, ...u }) => u));
  }),

  http.post('/api/admin/users', async ({ request }) => {
    await delay(400);

    const admin = getAdminFromToken(request);
    if (!admin) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });
    if (admin.role !== 'Admin') {
      return HttpResponse.json({ message: 'Bu işlem için yetkiniz yok.' }, { status: 403 });
    }

    const body = await request.json() as { name: string; email: string; password: string; role: string };

    if (db.adminUsers.find((u) => u.email === body.email)) {
      return HttpResponse.json({ message: 'Bu e-posta zaten kullanımda.' }, { status: 409 });
    }

    const newUser = {
      id: `adm-${String(db.adminUsers.length + 1).padStart(3, '0')}`,
      name: body.name,
      email: body.email,
      password: body.password,
      role: body.role as 'Admin' | 'Moderator' | 'Viewer',
    };

    db.adminUsers.push(newUser);
    const { password: _pw, ...safeUser } = newUser;
    return HttpResponse.json(safeUser, { status: 201 });
  }),

  http.put('/api/admin/users/:id', async ({ request, params }) => {
    await delay(350);

    const admin = getAdminFromToken(request);
    if (!admin) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });
    if (admin.role !== 'Admin') {
      return HttpResponse.json({ message: 'Bu işlem için yetkiniz yok.' }, { status: 403 });
    }

    const idx = db.adminUsers.findIndex((u) => u.id === params.id);
    if (idx === -1) return HttpResponse.json({ message: 'Kullanıcı bulunamadı.' }, { status: 404 });

    const body = await request.json() as Partial<{ name: string; email: string; password: string; role: string }>;

    if (body.email) {
      const duplicate = db.adminUsers.find((u) => u.id !== params.id && u.email === body.email);
      if (duplicate) {
        return HttpResponse.json({ message: 'Bu e-posta zaten kullanımda.' }, { status: 409 });
      }
    }

    db.adminUsers[idx] = { ...db.adminUsers[idx], ...body };

    const { password: _pw, ...safeUser } = db.adminUsers[idx];
    return HttpResponse.json(safeUser);
  }),

  http.delete('/api/admin/users/:id', async ({ request, params }) => {
    await delay(300);

    const admin = getAdminFromToken(request);
    if (!admin) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });
    if (admin.role !== 'Admin') {
      return HttpResponse.json({ message: 'Bu işlem için yetkiniz yok.' }, { status: 403 });
    }

    if (params.id === admin.id) {
      return HttpResponse.json({ message: 'Kendinizi silemezsiniz.' }, { status: 400 });
    }

    const idx = db.adminUsers.findIndex((u) => u.id === params.id);
    if (idx === -1) return HttpResponse.json({ message: 'Kullanıcı bulunamadı.' }, { status: 404 });

    db.adminUsers.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];
