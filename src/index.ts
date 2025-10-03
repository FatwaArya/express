import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Task, CreateTaskRequest, UpdateTaskRequest, LoginRequest, LoginResponse, ApiResponse, TaskQueryParams } from './types.js';

const app = express();
app.use(cors());
app.use(express.json());

// In-memory mock data
let tasks: Task[] = [];
let nextId = 1;

function seedTasks(): void {
  if (tasks.length > 0) return;
  const now = new Date();
  const add = (t: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = String(nextId++);
    const createdAt = new Date(now.getTime() - Math.floor(Math.random() * 7) * 86400000).toISOString();
    const updatedAt = createdAt;
    tasks.push({ id, createdAt, updatedAt, ...t });
  };
  add({ title: 'Set up project repo', description: 'Initialize repository and CI', status: 'done', priority: 'medium', dueDate: null });
  add({ title: 'Design login UI', description: 'PrimeVue sleek form', status: 'in_progress', priority: 'high', dueDate: new Date(now.getTime() + 2 * 86400000).toISOString().slice(0, 10) });
  add({ title: 'Implement tasks CRUD', description: 'API wiring and table', status: 'todo', priority: 'high', dueDate: new Date(now.getTime() + 5 * 86400000).toISOString().slice(0, 10) });
  add({ title: 'Write README', description: 'Usage instructions', status: 'todo', priority: 'low', dueDate: null });
}

// Helpers: filtering, sorting, pagination
function applyFilters(data: Task[], query: TaskQueryParams): Task[] {
  let result = [...data];
  const { search, status } = query;
  if (search) {
    const s = String(search).toLowerCase();
    result = result.filter((t) =>
      t.title.toLowerCase().includes(s) || (t.description || '').toLowerCase().includes(s)
    );
  }
  if (status) {
    const statuses = String(status).split(',');
    result = result.filter((t) => statuses.includes(t.status));
  }
  return result;
}

function applySort(data: Task[], query: TaskQueryParams): Task[] {
  const sortBy = query.sortBy || 'createdAt';
  const sortDir = (query.sortDir || 'desc').toLowerCase() === 'asc' ? 1 : -1;
  return [...data].sort((a, b) => {
    const av = (a as any)[sortBy];
    const bv = (b as any)[sortBy];
    if (av === bv) return 0;
    return av > bv ? sortDir : -1 * sortDir;
  });
}

function applyPagination(data: Task[], query: TaskQueryParams) {
  const page = Math.max(1, parseInt(String(query.page || '1'), 10));
  const limit = Math.max(1, Math.min(100, parseInt(String(query.limit || '10'), 10)));
  const total = data.length;
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const end = start + limit;
  return {
    items: data.slice(start, end),
    meta: { page, limit, total, pageCount, hasNext: page < pageCount, hasPrev: page > 1 },
  };
}

// Auth middleware (mock)
function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) {
    res.json({ message: 'Unauthorized' });
    return;
  }
  const token = auth.slice('Bearer '.length);
  if (token !== 'mock-token-123') {
    res.json({ message: 'Invalid token' });
    return;
  }
  next();
}


app.post('/login', (req: Request<{}, ApiResponse<LoginResponse>, LoginRequest>, res: Response<ApiResponse<LoginResponse>>) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.json({ message: 'Email and password are required' });
  }
  // Always succeed for mock
  return res.status(200).json({ data: { token: 'mock-token-123', user: { id: 1, email } } });
});

app.get('/tasks', requireAuth, (req: Request<{}, ApiResponse<Task[]>, {}, TaskQueryParams>, res: Response<ApiResponse<Task[]>>) => {
  const filtered = applyFilters(tasks, req.query);
  const sorted = applySort(filtered, req.query);
  const { items, meta } = applyPagination(sorted, req.query);
  return res.status(200).json({ data: items, meta });
});

app.post('/tasks', requireAuth, (req: Request<{}, ApiResponse<Task>, CreateTaskRequest>, res: Response<ApiResponse<Task>>) => {
  const { title, description = '', status = 'todo', dueDate = null, priority = 'medium' } = req.body || {};
  if (!title) return res.status(400).json({ message: 'Title is required' });
  const now = new Date().toISOString();
  const task: Task = { id: String(nextId++), title, description, status, dueDate, priority, createdAt: now, updatedAt: now };
  tasks.push(task);
  return res.status(201).json({ data: task });
});

app.put('/tasks/:id', requireAuth, (req: Request<{ id: string }, ApiResponse<Task>, UpdateTaskRequest>, res: Response<ApiResponse<Task>>) => {
  const id = String(req.params.id);
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Task not found' });
  const now = new Date().toISOString();
  tasks[idx] = { ...tasks[idx], ...req.body, id, updatedAt: now };
  return res.status(200).json({ data: tasks[idx] });
});

app.delete('/tasks/:id', requireAuth, (req: Request<{ id: string }, ApiResponse<Task>>, res: Response<ApiResponse<Task>>) => {
  const id = String(req.params.id);
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Task not found' });
  const [removed] = tasks.splice(idx, 1);
  return res.status(200).json({ data: removed });
});

// Static serving for production
// const __dirname = path.dirname(fileURLToPath(import.meta.url));
// const rootDir = path.resolve(__dirname, '..');
// const distPath = path.join(rootDir, 'dist');

// app.use(express.static(distPath));

// // SPA fallback (after API routes)
// app.get('*', (req: Request, res: Response) => {
//   // Do not hijack API calls
//   if (req.path.startsWith('/api')) return res.status(404).json({ message: 'Not found' });
//   return res.sendFile(path.join(distPath, 'index.html'));
// });

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  seedTasks();
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
