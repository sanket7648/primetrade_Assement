import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import type { Task, User } from '../types';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error';
}

const Dashboard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [completingId, setCompletingId] = useState<number | null>(null);
  const [error, setError] = useState<string>('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const navigate = useNavigate();
  
  // Safely parse user from local storage
  const userString = localStorage.getItem('user');
  const user: User | null = useMemo(() => userString ? JSON.parse(userString) : null, [userString]);

  const fetchTasks = useCallback(async () => {
    setLoadingTasks(true);
    setError('');
    try {
      const res = await api.get('/tasks');
      setTasks(res.data.data || []);
    } catch (err) {
      setError('Failed to load tasks. Please refresh the page.');
      console.error('Failed to fetch tasks', err);
    } finally {
      setLoadingTasks(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Auto-remove toasts after 4 seconds
  useEffect(() => {
    if (toasts.length > 0) {
      const timer = setTimeout(() => {
        setToasts(toasts.slice(1));
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toasts]);

  const addToast = useCallback((message: string, type: 'success' | 'error') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const handleCreateTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      addToast('Please enter a task title', 'error');
      return;
    }

    setLoading(true);
    try {
      await api.post('/tasks', { 
        title: title.trim(), 
        description: description.trim() || 'No description provided',
        status: 'pending'
      });
      setTitle('');
      setDescription('');
      addToast('Task created successfully!', 'success');
      fetchTasks(); // Refresh list
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.message || 'Failed to create task';
      addToast(errorMsg, 'error');
      console.error('Failed to create task', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleComplete = async (task: Task) => {
    const newStatus = task.status === 'pending' ? 'completed' : 'pending';
    setCompletingId(task.id);
    try {
      await api.put(`/tasks/${task.id}`, { status: newStatus });
      addToast(`Task marked as ${newStatus}!`, 'success');
      fetchTasks();
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.message || 'Failed to update task';
      addToast(errorMsg, 'error');
      console.error('Failed to update task', err);
    } finally {
      setCompletingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    setDeletingId(id);
    try {
      await api.delete(`/tasks/${id}`);
      addToast('Task deleted successfully!', 'success');
      fetchTasks(); // Refresh list
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.message || 'Failed to delete task';
      addToast(errorMsg, 'error');
      console.error('Failed to delete task', err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    addToast('Logged out successfully', 'success');
    setTimeout(() => navigate('/login'), 500);
  };

  // Calculate stats
  const stats = useMemo(() => ({
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    pending: tasks.filter(t => t.status === 'pending').length
  }), [tasks]);

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">My Tasks</h1>
            <p style={{ color: 'var(--text-light)', marginTop: '4px' }}>
              Welcome back, <strong>{user?.name || 'User'}</strong>
              {user?.role === 'admin' && (
                <span style={{ marginLeft: '8px', fontSize: '12px', padding: '2px 8px', background: '#8b5cf6', color: 'white', borderRadius: '4px', display: 'inline-block' }}>
                  👑 Admin
                </span>
              )}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {user?.role === 'admin' && (
              <button 
                onClick={() => navigate('/admin')} 
                style={{
                  background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                  color: 'white',
                  padding: '8px 16px',
                  fontSize: '13px',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: '600',
                  transition: 'all 0.2s'
                }}
              >
                📊 Admin Panel
              </button>
            )}
            <button onClick={handleLogout} className="btn btn-logout">
              Logout
            </button>
          </div>
        </div>

        {/* Task Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '24px' }}>
          <div style={{ background: 'var(--bg)', padding: '16px', borderRadius: '8px', boxShadow: 'var(--shadow-sm)', textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--primary)' }}>{stats.total}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>Total Tasks</div>
          </div>
          <div style={{ background: 'var(--bg)', padding: '16px', borderRadius: '8px', boxShadow: 'var(--shadow-sm)', textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--success)' }}>{stats.completed}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>Completed</div>
          </div>
          <div style={{ background: 'var(--bg)', padding: '16px', borderRadius: '8px', boxShadow: 'var(--shadow-sm)', textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--warning)' }}>{stats.pending}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>Pending</div>
          </div>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '24px' }}>
            <span className="alert-icon">✕</span>
            <span>{error}</span>
          </div>
        )}

        <div className="task-form">
          <h3 style={{ marginBottom: '16px', color: 'var(--text)' }}>Add New Task</h3>
          <form onSubmit={handleCreateTask}>
            <div className="form-group">
              <label htmlFor="title">Task Title</label>
              <input
                id="title"
                type="text"
                placeholder="What needs to be done?"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description (Optional)</label>
              <input
                id="description"
                type="text"
                placeholder="Add more details about this task..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="task-form-group">
              <button 
                type="submit" 
                disabled={loading}
                style={{ flex: 1 }}
              >
                {loading ? (
                  <>
                    <span className="loading" style={{ display: 'inline-block', marginRight: '8px' }}></span>
                    Creating...
                  </>
                ) : (
                  '+ Add Task'
                )}
              </button>
            </div>
          </form>
        </div>

        {loadingTasks ? (
          <div className="empty-state">
            <div className="loading" style={{ margin: '0 auto 16px' }}></div>
            <p className="empty-state-text">Loading your tasks...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <p className="empty-state-text">No tasks yet. Create one to get started!</p>
          </div>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li 
                key={task.id} 
                className="task-item"
                style={task.status === 'completed' ? { opacity: 0.7, borderLeftColor: 'var(--success)' } : {}}
              >
                <div className="task-content">
                  <div className="task-title" style={task.status === 'completed' ? { textDecoration: 'line-through', color: 'var(--text-light)' } : {}}>
                    {task.title}
                  </div>
                  <div className="task-meta">
                    {task.description && <span>{task.description}</span>}
                    <span style={{ marginLeft: '12px', opacity: 0.7, fontSize: '12px', display: 'inline-block', padding: '2px 8px', background: task.status === 'completed' ? 'var(--success)' : 'var(--warning)', color: 'white', borderRadius: '4px' }}>
                      {task.status === 'completed' ? '✓ Completed' : '⏳ Pending'}
                    </span>
                  </div>
                </div>
                <div className="task-actions">
                  <button
                    onClick={() => handleToggleComplete(task)}
                    disabled={completingId === task.id}
                    style={{
                      background: task.status === 'pending' ? 'var(--success)' : 'var(--text-lighter)',
                      color: 'white',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      fontSize: '13px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      marginRight: '8px'
                    }}
                  >
                    {completingId === task.id ? 'Updating...' : (task.status === 'pending' ? 'Complete' : 'Undo')}
                  </button>
                  <button
                    onClick={() => handleDelete(task.id)}
                    disabled={deletingId === task.id}
                    className="task-delete"
                  >
                    {deletingId === task.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Toast Notifications */}
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          <span style={{ fontSize: '18px' }}>
            {toast.type === 'success' ? '✓' : '✕'}
          </span>
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
};

export default Dashboard;