import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard, ListTodo, CheckCircle2, Clock, AlertCircle,
  Search, Plus, X, Hexagon, TrendingUp, Users, Zap, Pencil, Calendar
} from 'lucide-react';
import { api } from './api/client';
import type { Task, Dashboard, CategorySummary, UpdateTask } from './types';

const PRIORITY_VALUES: Record<string, number> = {
  Low: 0, Medium: 1, High: 2, Critical: 3
};

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  Todo: { label: 'Yapılacak', color: '#94a3b8' },
  InProgress: { label: 'Devam Ediyor', color: '#6366f1' },
  Review: { label: 'İnceleme', color: '#f59e0b' },
  Done: { label: 'Tamamlandı', color: '#22c55e' },
};

const STATUSES = ['Todo', 'InProgress', 'Review', 'Done'] as const;

export default function App() {
  const [page, setPage] = useState<'dashboard' | 'board' | 'list'>('dashboard');
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [dash, cats] = await Promise.all([
        api.getDashboard(),
        api.getCategories(),
      ]);
      setDashboard(dash);
      setCategories(cats);

      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (filterStatus) params.status = filterStatus;
      if (filterPriority) params.priority = filterPriority;
      const t = await api.getTasks(Object.keys(params).length ? params : undefined);
      setTasks(t);
    } catch (e) {
      console.error('Failed to load data:', e);
    }
    setLoading(false);
  }, [search, filterStatus, filterPriority]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleStatusChange = async (taskId: number, status: string) => {
    await api.updateTaskStatus(taskId, status);
    loadData();
  };

  const handleDelete = async (taskId: number) => {
    await api.deleteTask(taskId);
    loadData();
  };

  const handleCreateTask = async (data: {
    title: string; description: string; priority: number;
    assignedTo: string; tag: string; dueDate: string; categoryId: number;
  }) => {
    try {
      setError(null);
      await api.createTask({
        title: data.title,
        description: data.description || undefined,
        priority: data.priority,
        assignedTo: data.assignedTo || undefined,
        tag: data.tag || undefined,
        dueDate: data.dueDate || undefined,
        categoryId: data.categoryId,
      });
      setShowModal(false);
      loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Oluşturma başarısız oldu');
    }
  };

  const handleUpdateTask = async (taskId: number, data: UpdateTask) => {
    try {
      setError(null);
      await api.updateTask(taskId, data);
      setSelectedTask(null);
      loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Güncelleme başarısız oldu');
    }
  };

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Hexagon size={28} />
          <h1>KovanBoard</h1>
        </div>

        <nav className="sidebar-nav">
          <button className={`nav-item ${page === 'dashboard' ? 'active' : ''}`} onClick={() => setPage('dashboard')}>
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button className={`nav-item ${page === 'board' ? 'active' : ''}`} onClick={() => setPage('board')}>
            <ListTodo size={18} /> Kanban Board
            {dashboard && <span className="badge">{dashboard.totalTasks}</span>}
          </button>
          <button className={`nav-item ${page === 'list' ? 'active' : ''}`} onClick={() => setPage('list')}>
            <CheckCircle2 size={18} /> Görev Listesi
          </button>
        </nav>

        <div className="sidebar-categories">
          <h3>Kategoriler</h3>
          {categories.map(c => (
            <div key={c.id} className="cat-item">
              <span className="cat-dot" style={{ background: c.color }} />
              <span>{c.name}</span>
              <span>{c.taskCount}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* Main */}
      <main className="main">
        {loading && (
          <div className="loading"><span className="spinner" /> Yükleniyor...</div>
        )}
        {!loading && page === 'dashboard' && dashboard && <DashboardView dashboard={dashboard} />}
        {!loading && page === 'dashboard' && !dashboard && (
          <div className="empty-state">
            <AlertCircle size={32} />
            <p style={{ marginTop: '1rem' }}>Veriler yüklenemedi. Backend API çalıştığından emin olun.</p>
            <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={loadData}>Tekrar Dene</button>
          </div>
        )}
        {!loading && page === 'board' && (
          <BoardView
            tasks={tasks}
            loading={loading}
            search={search}
            onSearchChange={setSearch}
            filterStatus={filterStatus}
            onStatusFilter={setFilterStatus}
            filterPriority={filterPriority}
            onPriorityFilter={setFilterPriority}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
            onAdd={() => setShowModal(true)}
            onSelect={setSelectedTask}
          />
        )}
        {!loading && page === 'list' && (
          <ListView
            tasks={tasks}
            loading={loading}
            search={search}
            onSearchChange={setSearch}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
            onAdd={() => setShowModal(true)}
          />
        )}

        {showModal && (
          <TaskModal
            categories={categories}
            onClose={() => setShowModal(false)}
            onSave={handleCreateTask}
          />
        )}

        {selectedTask && (
          <TaskDetailModal
            task={selectedTask}
            categories={categories}
            onClose={() => { setSelectedTask(null); setError(null); }}
            onStatusChange={(s) => { handleStatusChange(selectedTask.id, s); setSelectedTask(null); }}
            onDelete={() => { handleDelete(selectedTask.id); setSelectedTask(null); }}
            onUpdate={handleUpdateTask}
            error={error}
          />
        )}
      </main>
    </div>
  );
}

/* ---- Dashboard View ---- */
function DashboardView({ dashboard }: { dashboard: Dashboard }) {
  return (
    <>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Proje durumuna genel bakış</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard title="Toplam Görev" value={dashboard.totalTasks} icon={<ListTodo size={20} />} color="purple" />
        <StatCard title="Devam Eden" value={dashboard.inProgressCount} icon={<TrendingUp size={20} />} color="blue" />
        <StatCard title="Tamamlanan" value={dashboard.doneCount} icon={<CheckCircle2 size={20} />} color="green" />
        <StatCard title="Kritik" value={dashboard.criticalCount} icon={<AlertCircle size={20} />} color="red" />
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <StatCard title="Yapılacak" value={dashboard.todoCount} icon={<Clock size={20} />} color="yellow" />
        <StatCard title="İnceleme" value={dashboard.reviewCount} icon={<Users size={20} />} color="blue" />
        <StatCard title="Gecikmiş" value={dashboard.overdueCount} icon={<Zap size={20} />} color="red" />
      </div>

      <div style={{ marginTop: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Son Görevler</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {dashboard.recentTasks.map(t => (
            <div key={t.id} className="task-card" style={{ cursor: 'default' }}>
              <div className="task-card-header">
                <h4>{t.title}</h4>
                <span className={`tag priority-${t.priority}`}>{t.priority}</span>
              </div>
              <div className="task-card-footer">
                <div className="task-tags">
                  <span className="tag category" style={{ borderColor: t.categoryColor, color: t.categoryColor }}>{t.categoryName}</span>
                  <span className="tag" style={{ background: STATUS_CONFIG[t.status]?.color + '22', color: STATUS_CONFIG[t.status]?.color }}>
                    {STATUS_CONFIG[t.status]?.label}
                  </span>
                </div>
                {t.assignedTo && (
                  <span className="avatar">{t.assignedTo.slice(0, 2).toUpperCase()}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function StatCard({ title, value, icon, color }: { title: string; value: number; icon: React.ReactNode; color: string }) {
  return (
    <div className="stat-card">
      <div className="stat-info">
        <h3>{title}</h3>
        <div className="number">{value}</div>
      </div>
      <div className={`stat-icon ${color}`}>{icon}</div>
    </div>
  );
}

/* ---- Board View ---- */
function BoardView({
  tasks, loading, search, onSearchChange, filterStatus, onStatusFilter,
  filterPriority, onPriorityFilter, onAdd, onSelect,
}: {
  tasks: Task[]; loading: boolean; search: string; onSearchChange: (s: string) => void;
  filterStatus: string; onStatusFilter: (s: string) => void;
  filterPriority: string; onPriorityFilter: (s: string) => void;
  onStatusChange: (id: number, status: string) => void;
  onDelete: (id: number) => void;
  onAdd: () => void;
  onSelect: (t: Task) => void;
}) {
  return (
    <>
      <div className="page-header">
        <div>
          <h2>Kanban Board</h2>
          <p>Görevleri sürükle-bırak mantığıyla yönet</p>
        </div>
        <button className="btn btn-primary" onClick={onAdd}>
          <Plus size={16} /> Yeni Görev
        </button>
      </div>

      <Toolbar
        search={search}
        onSearchChange={onSearchChange}
        filterStatus={filterStatus}
        onStatusFilter={onStatusFilter}
        filterPriority={filterPriority}
        onPriorityFilter={onPriorityFilter}
      />

      {loading ? (
        <div className="loading"><span className="spinner" /> Yükleniyor...</div>
      ) : (
        <div className="board">
          {STATUSES.map(status => {
            const col = STATUS_CONFIG[status];
            const colTasks = tasks.filter(t => t.status === status);
            return (
              <div key={status} className="board-column">
                <div className="column-header">
                  <h3>
                    <span className="column-dot" style={{ background: col.color }} />
                    {col.label}
                  </h3>
                  <span className="count">{colTasks.length}</span>
                </div>
                <div className="column-body">
                  {colTasks.map(t => (
                    <TaskCard key={t.id} task={t} onClick={() => onSelect(t)} />
                  ))}
                  {colTasks.length === 0 && (
                    <div className="empty-state">Görev yok</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

/* ---- List View ---- */
function ListView({
  tasks, loading, search, onSearchChange, onStatusChange, onDelete, onAdd,
}: {
  tasks: Task[]; loading: boolean; search: string; onSearchChange: (s: string) => void;
  onStatusChange: (id: number, status: string) => void;
  onDelete: (id: number) => void;
  onAdd: () => void;
}) {
  return (
    <>
      <div className="page-header">
        <div>
          <h2>Görev Listesi</h2>
          <p>Tüm görevlerin tablo görünümü</p>
        </div>
        <button className="btn btn-primary" onClick={onAdd}>
          <Plus size={16} /> Yeni Görev
        </button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input placeholder="Görev ara..." value={search} onChange={e => onSearchChange(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="loading"><span className="spinner" /> Yükleniyor...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {tasks.map(t => (
            <div key={t.id} className="task-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 500 }}>{t.title}</h4>
                {t.description && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{t.description}</p>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="tag category" style={{ borderColor: t.categoryColor, color: t.categoryColor }}>{t.categoryName}</span>
                <span className={`tag priority-${t.priority}`}>{t.priority}</span>
                {t.dueDate && (
                  <span className={`tag due-date${t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'Done' ? ' due-date-overdue' : ''}`}>
                    {new Date(t.dueDate).toLocaleDateString('tr-TR')}
                  </span>
                )}
                <select
                  className="filter-select"
                  value={t.status}
                  onChange={e => onStatusChange(t.id, e.target.value)}
                  style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                >
                  {STATUSES.map(s => (
                    <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                  ))}
                </select>
                {t.assignedTo && <span className="avatar">{t.assignedTo.slice(0, 2).toUpperCase()}</span>}
                <button className="btn btn-danger btn-sm" onClick={() => onDelete(t.id)}>
                  <X size={12} />
                </button>
              </div>
            </div>
          ))}
          {tasks.length === 0 && <div className="empty-state">Henüz görev yok</div>}
        </div>
      )}
    </>
  );
}

/* ---- Components ---- */
function Toolbar({
  search, onSearchChange, filterStatus, onStatusFilter, filterPriority, onPriorityFilter,
}: {
  search: string; onSearchChange: (s: string) => void;
  filterStatus: string; onStatusFilter: (s: string) => void;
  filterPriority: string; onPriorityFilter: (s: string) => void;
}) {
  return (
    <div className="toolbar">
      <div className="search-box">
        <Search size={16} />
        <input placeholder="Görev ara..." value={search} onChange={e => onSearchChange(e.target.value)} />
      </div>
      <select className="filter-select" value={filterStatus} onChange={e => onStatusFilter(e.target.value)}>
        <option value="">Tüm Durumlar</option>
        {STATUSES.map(s => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
      </select>
      <select className="filter-select" value={filterPriority} onChange={e => onPriorityFilter(e.target.value)}>
        <option value="">Tüm Öncelikler</option>
        <option value="Critical">Kritik</option>
        <option value="High">Yüksek</option>
        <option value="Medium">Orta</option>
        <option value="Low">Düşük</option>
      </select>
    </div>
  );
}

function TaskCard({ task, onClick }: { task: Task; onClick: () => void }) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Done';
  return (
    <div className="task-card" onClick={onClick}>
      <div className="task-card-header">
        <h4>{task.title}</h4>
      </div>
      {task.description && <p>{task.description.length > 80 ? task.description.slice(0, 80) + '...' : task.description}</p>}
      <div className="task-card-footer">
        <div className="task-tags">
          <span className={`tag priority-${task.priority}`}>{task.priority}</span>
          <span className="tag category" style={{ borderColor: task.categoryColor, color: task.categoryColor }}>
            {task.categoryName}
          </span>
          {task.tag && <span className="tag" style={{ background: 'var(--bg-hover)', color: 'var(--text-muted)' }}>{task.tag}</span>}
          {task.dueDate && (
            <span className={`tag due-date${isOverdue ? ' due-date-overdue' : ''}`}>
              <Calendar size={10} />
              {new Date(task.dueDate).toLocaleDateString('tr-TR')}
            </span>
          )}
        </div>
        {task.assignedTo && (
          <span className="avatar">{task.assignedTo.slice(0, 2).toUpperCase()}</span>
        )}
      </div>
    </div>
  );
}

/* ---- Modals ---- */
function TaskModal({
  categories, onClose, onSave,
}: {
  categories: CategorySummary[];
  onClose: () => void;
  onSave: (data: { title: string; description: string; priority: number; assignedTo: string; tag: string; dueDate: string; categoryId: number }) => void;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState(1);
  const [assignedTo, setAssignedTo] = useState('');
  const [tag, setTag] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 1);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Yeni Görev Oluştur</h3>
        <div className="form-group">
          <label>Başlık</label>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Görev başlığı..." />
        </div>
        <div className="form-group">
          <label>Açıklama</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Detaylı açıklama..." />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Öncelik</label>
            <select value={priority} onChange={e => setPriority(Number(e.target.value))}>
              <option value={0}>Düşük</option>
              <option value={1}>Orta</option>
              <option value={2}>Yüksek</option>
              <option value={3}>Kritik</option>
            </select>
          </div>
          <div className="form-group">
            <label>Kategori</label>
            <select value={categoryId} onChange={e => setCategoryId(Number(e.target.value))}>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>Son Teslim Tarihi</label>
          <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Atanan Kişi</label>
            <input value={assignedTo} onChange={e => setAssignedTo(e.target.value)} placeholder="İsim..." />
          </div>
          <div className="form-group">
            <label>Etiket</label>
            <input value={tag} onChange={e => setTag(e.target.value)} placeholder="Etiket..." />
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>İptal</button>
          <button className="btn btn-primary" onClick={() => onSave({ title, description, priority, assignedTo, tag, dueDate, categoryId })} disabled={!title}>
            <Plus size={16} /> Oluştur
          </button>
        </div>
      </div>
    </div>
  );
}

function TaskDetailModal({
  task, categories, onClose, onStatusChange, onDelete, onUpdate, error,
}: {
  task: Task;
  categories: CategorySummary[];
  onClose: () => void;
  onStatusChange: (status: string) => void;
  onDelete: () => void;
  onUpdate: (taskId: number, data: UpdateTask) => void;
  error: string | null;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(PRIORITY_VALUES[task.priority] ?? 1);
  const [categoryId, setCategoryId] = useState(task.categoryId);
  const [assignedTo, setAssignedTo] = useState(task.assignedTo || '');
  const [tag, setTag] = useState(task.tag || '');
  const [dueDate, setDueDate] = useState(task.dueDate ? task.dueDate.split('T')[0] : '');

  const handleSave = () => {
    onUpdate(task.id, {
      title,
      description: description || undefined,
      priority,
      categoryId,
      assignedTo: assignedTo || undefined,
      tag: tag || undefined,
      dueDate: dueDate || undefined,
    });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setTitle(task.title);
    setDescription(task.description || '');
    setPriority(PRIORITY_VALUES[task.priority] ?? 1);
    setCategoryId(task.categoryId);
    setAssignedTo(task.assignedTo || '');
    setTag(task.tag || '');
    setDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        {error && (
          <div className="error-message">{error}</div>
        )}

        {!isEditing ? (
          <>
            <div className="modal-header">
              <h3>{task.title}</h3>
              <div className="modal-header-actions">
                <button className="btn btn-edit btn-sm" onClick={() => setIsEditing(true)}>
                  <Pencil size={14} /> Düzenle
                </button>
                <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16} /></button>
              </div>
            </div>

            {task.description && <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem', lineHeight: 1.6 }}>{task.description}</p>}

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <span className={`tag priority-${task.priority}`}>{task.priority}</span>
              <span className="tag category" style={{ borderColor: task.categoryColor, color: task.categoryColor }}>{task.categoryName}</span>
              {task.tag && <span className="tag" style={{ background: 'var(--bg-hover)', color: 'var(--text-muted)' }}>{task.tag}</span>}
              {task.assignedTo && <span className="tag" style={{ background: 'var(--accent)', color: 'white' }}>{task.assignedTo}</span>}
            </div>

            <div className="form-group">
              <label>Durum Değiştir</label>
              <select className="filter-select" value={task.status} onChange={e => onStatusChange(e.target.value)} style={{ width: '100%' }}>
                {STATUSES.map(s => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
              </select>
            </div>

            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Oluşturulma: {new Date(task.createdAt).toLocaleDateString('tr-TR')}
              {task.dueDate && ` • Son Teslim: ${new Date(task.dueDate).toLocaleDateString('tr-TR')}`}
              {task.completedAt && ` • Tamamlanma: ${new Date(task.completedAt).toLocaleDateString('tr-TR')}`}
            </div>

            <div className="modal-actions">
              <button className="btn btn-danger" onClick={onDelete}>Sil</button>
              <button className="btn btn-ghost" onClick={onClose}>Kapat</button>
            </div>
          </>
        ) : (
          <>
            <h3 style={{ marginBottom: '1.25rem' }}>Görevi Düzenle</h3>
            <div className="form-group">
              <label>Başlık</label>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Görev başlığı..." />
            </div>
            <div className="form-group">
              <label>Açıklama</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Detaylı açıklama..." />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Öncelik</label>
                <select value={priority} onChange={e => setPriority(Number(e.target.value))}>
                  <option value={0}>Düşük</option>
                  <option value={1}>Orta</option>
                  <option value={2}>Yüksek</option>
                  <option value={3}>Kritik</option>
                </select>
              </div>
              <div className="form-group">
                <label>Kategori</label>
                <select value={categoryId} onChange={e => setCategoryId(Number(e.target.value))}>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Son Teslim Tarihi</label>
              <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Atanan Kişi</label>
                <input value={assignedTo} onChange={e => setAssignedTo(e.target.value)} placeholder="İsim..." />
              </div>
              <div className="form-group">
                <label>Etiket</label>
                <input value={tag} onChange={e => setTag(e.target.value)} placeholder="Etiket..." />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={handleCancel}>İptal</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={!title}>
                Kaydet
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
