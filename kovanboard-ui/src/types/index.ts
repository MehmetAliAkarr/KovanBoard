export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  assignedTo: string | null;
  tag: string | null;
  createdAt: string;
  dueDate: string | null;
  completedAt: string | null;
  categoryId: number;
  categoryName: string;
  categoryColor: string;
}

export interface Dashboard {
  totalTasks: number;
  todoCount: number;
  inProgressCount: number;
  reviewCount: number;
  doneCount: number;
  criticalCount: number;
  overdueCount: number;
  categorySummaries: CategorySummary[];
  recentTasks: Task[];
}

export interface CategorySummary {
  id: number;
  name: string;
  color: string;
  icon: string;
  taskCount: number;
}

export interface CreateTask {
  title: string;
  description?: string;
  priority: number;
  assignedTo?: string;
  tag?: string;
  dueDate?: string;
  categoryId: number;
}

export interface UpdateTask {
  title?: string;
  description?: string;
  status?: number;
  priority?: number;
  assignedTo?: string;
  tag?: string;
  dueDate?: string;
  categoryId?: number;
}
