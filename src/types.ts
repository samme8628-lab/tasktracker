export type Priority = 'Low' | 'Medium' | 'High';
export type Status = 'Pending' | 'In Progress' | 'Completed';

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  dueDate: string;
  user: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
}

export interface AuthResponse {
  token: string;
  user: User;
  message?: string;
}

export type FilterStatus = 'All' | 'Pending' | 'In Progress' | 'Completed';
export type FilterPriority = 'All' | 'Low' | 'Medium' | 'High';
export type SortOption = 'dueDate' | 'priority' | 'createdAt' | 'title';
