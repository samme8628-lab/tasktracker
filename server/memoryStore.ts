import bcrypt from 'bcryptjs';

export interface MemoryUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface MemoryTask {
  _id: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'In Progress' | 'Completed';
  dueDate: string;
  user: string; // userId
  createdAt: string;
  updatedAt: string;
}

const users: MemoryUser[] = [];
const tasks: MemoryTask[] = [];

// Seed default demo user if empty
(async () => {
  const hash = await bcrypt.hash('password123', 10);
  const demoUserId = 'user_demo_123';
  users.push({
    id: demoUserId,
    name: 'Samrin',
    email: 'samrin@example.com',
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  });

  // Seed default demo tasks for Samrin
  const today = new Date();
  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + 4);
  const inTwoDays = new Date(today);
  inTwoDays.setDate(today.getDate() + 2);

  tasks.push(
    {
      _id: 'task_1',
      title: 'Complete DBMS Assignment',
      description: 'Finish Unit 3 assignment and prepare lecture notes.',
      priority: 'High',
      status: 'In Progress',
      dueDate: inTwoDays.toISOString().split('T')[0],
      user: demoUserId,
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      _id: 'task_2',
      title: 'Review React & Node.js Concepts',
      description: 'Practice building protected routes and state management.',
      priority: 'Medium',
      status: 'Pending',
      dueDate: nextWeek.toISOString().split('T')[0],
      user: demoUserId,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      _id: 'task_3',
      title: 'Setup Environment & Dependencies',
      description: 'Install required packages and test backend endpoints.',
      priority: 'Low',
      status: 'Completed',
      dueDate: today.toISOString().split('T')[0],
      user: demoUserId,
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    }
  );
})();

export const memoryStore = {
  // Users
  findUserByEmail: (email: string) => {
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },
  findUserById: (id: string) => {
    return users.find((u) => u.id === id);
  },
  createUser: async (name: string, email: string, passwordPlain: string) => {
    const passwordHash = await bcrypt.hash(passwordPlain, 10);
    const newUser: MemoryUser = {
      id: 'user_' + Math.random().toString(36).substring(2, 11),
      name,
      email: email.toLowerCase(),
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    return newUser;
  },

  // Tasks
  getTasksForUser: (userId: string) => {
    return tasks.filter((t) => t.user === userId);
  },
  getTaskById: (taskId: string) => {
    return tasks.find((t) => t._id === taskId);
  },
  createTask: (userId: string, data: { title: string; description: string; priority: 'Low' | 'Medium' | 'High'; status: 'Pending' | 'In Progress' | 'Completed'; dueDate: string }) => {
    const now = new Date().toISOString();
    const newTask: MemoryTask = {
      _id: 'task_' + Math.random().toString(36).substring(2, 11),
      title: data.title,
      description: data.description || '',
      priority: data.priority || 'Medium',
      status: data.status || 'Pending',
      dueDate: data.dueDate,
      user: userId,
      createdAt: now,
      updatedAt: now,
    };
    tasks.push(newTask);
    return newTask;
  },
  updateTask: (taskId: string, userId: string, data: Partial<MemoryTask>) => {
    const index = tasks.findIndex((t) => t._id === taskId && t.user === userId);
    if (index === -1) return null;
    const existing = tasks[index];
    const updated: MemoryTask = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    tasks[index] = updated;
    return updated;
  },
  deleteTask: (taskId: string, userId: string) => {
    const index = tasks.findIndex((t) => t._id === taskId && t.user === userId);
    if (index === -1) return false;
    tasks.splice(index, 1);
    return true;
  },
};
