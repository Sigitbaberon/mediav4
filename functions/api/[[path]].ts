
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { jwt, sign } from 'hono/jwt';
import type { PagesFunction } from '@cloudflare/workers-types';
import type { Context, Next } from 'hono';

// --- TYPES (Mirrored from frontend for consistency) ---
enum Platform {
  Facebook = 'Facebook',
  YouTube = 'YouTube',
  Instagram = 'Instagram',
  TikTok = 'TikTok',
}

enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

interface User {
  id: string;
  username: string;
  passwordHash: string;
  role: Role;
  coins: number;
}

interface Task {
  id: string;
  creatorId: string;
  creatorUsername: string;
  platform: Platform;
  url: string;
  engagementsTarget: number;
  engagementsCompleted: number;
  coinReward: number; // Coins earned by completer
  totalCost: number; // Coins paid by creator
  createdAt: string; // ISO string
  completedBy: string[]; // Array of user IDs who completed this task
}

// --- HONO SETUP AND TYPES ---
// Define the environment variables and bindings expected by the worker
type Env = {
    RAXNET_KV: KVNamespace;
    JWT_SECRET: string;
};

// Define the shape of the variables available in the Hono context after auth
type AuthVariables = {
    user: User;
    token: string;
};

const app = new Hono<{ Bindings: Env; Variables: AuthVariables }>().basePath('/api');

// --- UTILITY FUNCTIONS ---
const sha256 = async (str: string): Promise<string> => {
  const buffer = new TextEncoder().encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

// --- MIDDLEWARE ---

// CORS middleware to allow requests from any origin
app.use('*', cors());

// Authentication middleware setup
const authMiddleware = () => jwt({
    secret: (c: Context<{ Bindings: Env }>) => c.env.JWT_SECRET
});

// Middleware to load the full user object for an authenticated request
const loadUser = async (c: Context<{ Bindings: Env, Variables: AuthVariables }>, next: Next) => {
    try {
        const payload = c.get('jwtPayload');
        if (!payload || !payload.id) {
            return c.json({ error: 'Invalid token payload' }, 401);
        }
        const user = await c.env.RAXNET_KV.get<User>(`user:${payload.id}`, 'json');
        if (!user) {
            return c.json({ error: 'User not found' }, 401);
        }
        c.set('user', user);
        await next();
    } catch (e) {
        return c.json({ error: 'Authentication failed', message: (e as Error).message }, 401);
    }
};

const adminOnly = async (c: Context<{ Bindings: Env, Variables: AuthVariables }>, next: Next) => {
    const user = c.get('user');
    if (user.role !== Role.ADMIN) {
        return c.json({ error: 'Forbidden' }, 403);
    }
    await next();
}


// Apply auth middleware to protected routes
app.use('/me', authMiddleware(), loadUser);
app.use('/tasks/*', authMiddleware(), loadUser);
app.use('/admin/*', authMiddleware(), loadUser, adminOnly);


// One-time setup to create admin user if none exists
app.use('*', async (c, next) => {
    const adminExists = await c.env.RAXNET_KV.get('admin_exists');
    if (!adminExists) {
        const passwordHash = await sha256('24032000');
        const adminUser: User = {
            id: 'admin-01',
            username: 'sigit',
            passwordHash: passwordHash,
            role: Role.ADMIN,
            coins: 1000,
        };
        await c.env.RAXNET_KV.put(`user:admin-01`, JSON.stringify(adminUser));
        await c.env.RAXNET_KV.put(`user_lookup:sigit`, 'admin-01');
        await c.env.RAXNET_KV.put('admin_exists', 'true');
    }
    await next();
});

// --- PUBLIC ROUTES ---

app.post('/register', async (c) => {
    const { username, password } = await c.req.json();
    if (!username || !password || password.length < 6) {
        return c.json({ error: 'Username and a password of at least 6 characters are required' }, 400);
    }

    const existingUserId = await c.env.RAXNET_KV.get(`user_lookup:${username}`);
    if (existingUserId) {
        return c.json({ error: 'Username already exists' }, 409);
    }
    
    const id = `user-${crypto.randomUUID()}`;
    const passwordHash = await sha256(password);
    const newUser: User = { id, username, passwordHash, role: Role.USER, coins: 20 };

    await c.env.RAXNET_KV.put(`user:${id}`, JSON.stringify(newUser));
    await c.env.RAXNET_KV.put(`user_lookup:${username}`, id);

    const payload = { id: newUser.id, role: newUser.role, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 }; // 7 day expiry
    const token = await sign(payload, c.env.JWT_SECRET);

    return c.json({ user: newUser, token });
});

app.post('/login', async (c) => {
    const { username, password } = await c.req.json();
    
    const userId = await c.env.RAXNET_KV.get(`user_lookup:${username}`);
    if (!userId) return c.json({ error: 'Invalid username or password' }, 401);

    const user = await c.env.RAXNET_KV.get<User>(`user:${userId}`, 'json');
    const passwordHash = await sha256(password);

    if (!user || user.passwordHash !== passwordHash) {
        return c.json({ error: 'Invalid username or password' }, 401);
    }

    const payload = { id: user.id, role: user.role, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 };
    const token = await sign(payload, c.env.JWT_SECRET);
    
    return c.json({ user, token });
});

// --- AUTHENTICATED ROUTES ---

app.get('/me', (c) => {
    const user = c.get('user');
    return c.json(user);
});

// --- TASK ROUTES ---
app.post('/tasks', async (c) => {
    const user = c.get('user');
    const { platform, url, engagementsTarget, coinReward } = await c.req.json<{platform: Platform, url: string, engagementsTarget: number, coinReward: number}>();
    
    const totalCost = engagementsTarget * coinReward;
    if (user.coins < totalCost) {
        return c.json({ error: 'Insufficient coins' }, 400);
    }

    user.coins -= totalCost;

    const newTask: Task = {
        id: `task-${crypto.randomUUID()}`,
        creatorId: user.id,
        creatorUsername: user.username,
        platform, url, engagementsTarget, coinReward, totalCost,
        engagementsCompleted: 0,
        createdAt: new Date().toISOString(),
        completedBy: [],
    };
    
    await c.env.RAXNET_KV.put(`user:${user.id}`, JSON.stringify(user));
    await c.env.RAXNET_KV.put(`task:${newTask.id}`, JSON.stringify(newTask));

    return c.json(newTask, 201);
});

app.get('/tasks/my', async (c) => {
    const user = c.get('user');
    const list = await c.env.RAXNET_KV.list({ prefix: 'task:' });
    const taskPromises = list.keys.map(key => c.env.RAXNET_KV.get<Task>(key.name, 'json'));
    const allTasks = (await Promise.all(taskPromises)).filter(Boolean) as Task[];
    const userTasks = allTasks.filter(task => task.creatorId === user.id);
    return c.json(userTasks);
});

app.get('/tasks/available', async (c) => {
    const user = c.get('user');
    const list = await c.env.RAXNET_KV.list({ prefix: 'task:' });
    const taskPromises = list.keys.map(key => c.env.RAXNET_KV.get<Task>(key.name, 'json'));
    const allTasks = (await Promise.all(taskPromises)).filter(Boolean) as Task[];

    const availableTasks = allTasks.filter(task =>
        task.creatorId !== user.id &&
        !task.completedBy.includes(user.id) &&
        task.engagementsCompleted < task.engagementsTarget
    );
    return c.json(availableTasks);
});

app.post('/tasks/:id/complete', async (c) => {
    const user = c.get('user');
    const taskId = c.req.param('id');
    const task = await c.env.RAXNET_KV.get<Task>(`task:${taskId}`, 'json');

    if (!task) return c.json({ error: 'Task not found' }, 404);
    if (task.creatorId === user.id) return c.json({ error: 'Cannot complete your own task' }, 400);
    if (task.completedBy.includes(user.id)) return c.json({ error: 'Task already completed' }, 400);
    if (task.engagementsCompleted >= task.engagementsTarget) return c.json({ error: 'Task is already fulfilled' }, 400);

    task.engagementsCompleted += 1;
    task.completedBy.push(user.id);
    user.coins += task.coinReward;

    await c.env.RAXNET_KV.put(`task:${task.id}`, JSON.stringify(task));
    await c.env.RAXNET_KV.put(`user:${user.id}`, JSON.stringify(user));
    
    return c.json({ task, user });
});

// --- ADMIN ROUTES ---

app.get('/admin/users', async (c) => {
    const list = await c.env.RAXNET_KV.list({ prefix: 'user:' });
    const userPromises = list.keys.map(key => c.env.RAXNET_KV.get<User>(key.name, 'json'));
    const users = (await Promise.all(userPromises)).filter(Boolean) as User[];
    return c.json(users);
});

app.get('/admin/tasks', async (c) => {
    const list = await c.env.RAXNET_KV.list({ prefix: 'task:' });
    const taskPromises = list.keys.map(key => c.env.RAXNET_KV.get<Task>(key.name, 'json'));
    const tasks = (await Promise.all(taskPromises)).filter(Boolean) as Task[];
    return c.json(tasks);
});

app.get('/admin/stats', async (c) => {
    const userList = await c.env.RAXNET_KV.list({ prefix: 'user:' });
    const taskList = await c.env.RAXNET_KV.list({ prefix: 'task:' });

    const userPromises = userList.keys.map(key => c.env.RAXNET_KV.get<User>(key.name, 'json'));
    const users = (await Promise.all(userPromises)).filter(Boolean) as User[];
    
    const taskPromises = taskList.keys.map(key => c.env.RAXNET_KV.get<Task>(key.name, 'json'));
    const tasks = (await Promise.all(taskPromises)).filter(Boolean) as Task[];

    const tasksByPlatform = Object.values(Platform).map(p => ({
        platform: p,
        count: tasks.filter(t => t.platform === p).length,
    }));

    const stats = {
        totalUsers: users.length,
        totalTasks: tasks.length,
        totalCoins: users.reduce((sum, u) => sum + u.coins, 0),
        tasksByPlatform,
    };
    return c.json(stats);
});

// The onRequest function is the entry point for all requests to this Pages Function.
export const onRequest: PagesFunction<Env> = (context) => {
    return app.fetch(context.request, context.env, context);
};
