import { http, HttpResponse, delay } from 'msw';
import mockData from '../../../mock-data.json';

interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  department: string;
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

const db = {
  users: [...mockData.users] as User[],
  adminUsers: [...mockData.adminUsers],
  tasks: [...mockData.tasks] as Task[],
};

export function resetDb() {
  db.users = [...mockData.users] as User[];
  db.adminUsers = [...mockData.adminUsers];
  db.tasks = [...mockData.tasks] as Task[];
}

function generateToken(id: string) {
  return btoa(`${id}:${Date.now()}`);
}

function getTokenFromHeader(request: Request): string | null {
  const auth = request.headers.get('Authorization') ?? '';
  const token = auth.replace('Bearer ', '').trim();
  return token || null;
}

function getUserFromToken(request: Request): User | null {
  const token = getTokenFromHeader(request);
  if (!token) return null;
  try {
    const [id] = atob(token).split(':');
    return db.users.find((u) => u.id === id) ?? null;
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

export const handlers = [

  http.post('/api/auth/login', async ({ request }) => {
    await delay(400);
    const { email, password } = await request.json() as { email: string; password: string };

    const user = db.users.find((u) => u.email === email && u.password === password);

    if (!user) {
      return HttpResponse.json({ message: 'E-posta veya şifre hatalı.' }, { status: 401 });
    }

    const { password: _pw, ...safeUser } = user;
    const token = generateToken(user.id);

    return HttpResponse.json({ user: safeUser, token });
  }),

  http.get('/api/tasks', async ({ request }) => {
    await delay(300);

    const user = getUserFromToken(request);
    if (!user) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });

    const url = new URL(request.url);
    const status    = url.searchParams.get('status') as TaskStatus | 'all' | null;
    const priority  = url.searchParams.get('priority');
    const category  = url.searchParams.get('category');
    const search    = url.searchParams.get('search')?.toLowerCase() ?? '';
    const sortOrder = (url.searchParams.get('sortOrder') ?? 'desc') as 'asc' | 'desc';
    const page      = Number(url.searchParams.get('page') ?? 1);
    const limit     = Number(url.searchParams.get('limit') ?? 10);

    let filtered = db.tasks.filter((t) => t.createdBy === user.id);

    if (status && status !== 'all')     filtered = filtered.filter((t) => t.status === status);
    if (priority && priority !== 'all') filtered = filtered.filter((t) => t.priority === priority);
    if (category && category !== 'all') filtered = filtered.filter((t) => t.category === category);
    if (search)                          filtered = filtered.filter((t) => t.title.toLowerCase().includes(search));

    filtered.sort((a, b) => {
      const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortOrder === 'asc' ? diff : -diff;
    });

    const enriched = paginate(filtered, page, limit);
    enriched.data = enriched.data.map((t) => ({
      ...t,
      createdByName: db.users.find((u) => u.id === t.createdBy)?.name ?? t.createdBy,
    }));

    return HttpResponse.json(enriched);
  }),

  http.get('/api/tasks/:id', async ({ request, params }) => {
    await delay(200);

    const user = getUserFromToken(request);
    if (!user) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });

    const task = db.tasks.find((t) => t.id === params.id && t.createdBy === user.id);
    if (!task) return HttpResponse.json({ message: 'Talep bulunamadı.' }, { status: 404 });

    const reviewer = task.reviewedBy
      ? db.adminUsers.find((u) => u.id === task.reviewedBy)
      : null;

    return HttpResponse.json({ ...task, reviewedByName: reviewer?.name ?? null });
  }),

  http.post('/api/tasks', async ({ request }) => {
    await delay(400);

    const user = getUserFromToken(request);
    if (!user) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });

    const body = await request.json() as {
      title: string;
      description: string;
      priority: Priority;
      category: string;
    };

    const now = new Date().toISOString();
    const newTask: Task = {
      id: `tsk-${String(db.tasks.length + 1).padStart(3, '0')}`,
      title: body.title,
      description: body.description,
      priority: body.priority,
      category: body.category,
      status: 'pending',
      createdBy: user.id,
      createdAt: now,
      updatedAt: now,
    };

    db.tasks.push(newTask);
    return HttpResponse.json(newTask, { status: 201 });
  }),

  http.get('/api/dashboard/stats', async ({ request }) => {
    await delay(250);

    const user = getUserFromToken(request);
    if (!user) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });

    const myTasks = db.tasks.filter((t) => t.createdBy === user.id);

    const pendingTotal  = myTasks.filter((t) => t.status === 'pending').length;
    const approvedTotal = myTasks.filter((t) => t.status === 'approved').length;
    const rejectedTotal = myTasks.filter((t) => t.status === 'rejected').length;
    const totalTasks    = myTasks.length;

    const priorityDistribution = myTasks
      .filter((t) => t.status === 'pending')
      .reduce<Record<string, number>>(
        (acc, t) => ({ ...acc, [t.priority]: (acc[t.priority] ?? 0) + 1 }),
        { low: 0, normal: 0, high: 0, urgent: 0 }
      );

    return HttpResponse.json({ pendingTotal, approvedTotal, rejectedTotal, totalTasks, priorityDistribution });
  }),

  http.get('/api/dashboard/recent-activity', async ({ request }) => {
    await delay(250);

    const user = getUserFromToken(request);
    if (!user) return HttpResponse.json({ message: 'Yetkisiz.' }, { status: 401 });

    const recentActivity = db.tasks
      .filter((t) => t.createdBy === user.id && (t.status === 'approved' || t.status === 'rejected') && t.reviewedAt)
      .sort((a, b) => new Date(b.reviewedAt!).getTime() - new Date(a.reviewedAt!).getTime())
      .slice(0, 10)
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
];
