import type { Task, Dashboard, CategorySummary, CreateTask, UpdateTask } from '../types';

const API = 'http://localhost:5164/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`API Error: ${res.status}`);
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  getDashboard: () => request<Dashboard>('/dashboard'),

  getTasks: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<Task[]>(`/tasks${qs}`);
  },

  getTask: (id: number) => request<Task>(`/tasks/${id}`),

  createTask: (data: CreateTask) =>
    request<Task>('/tasks', { method: 'POST', body: JSON.stringify(data) }),

  updateTask: (id: number, data: UpdateTask) =>
    request<Task>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  deleteTask: (id: number) =>
    request<void>(`/tasks/${id}`, { method: 'DELETE' }),

  updateTaskStatus: (id: number, status: string) =>
    request<Task>(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(status),
    }),

  getCategories: () => request<CategorySummary[]>('/categories'),
};
