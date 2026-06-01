import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import type { Task, User } from '../types';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error';
}

const AdminDashboard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<Map<number, User>>(new Map());
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [completingId, setCompletingId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const navigate = useNavigate();

  // Get current user from localStorage
  const userString = localStorage.getItem('user');
  const currentUser: User | null = useMemo(() => userString ? JSON.parse(userString) : null, [userString]);

  // Check if user is admin
  const isAdmin = useMemo(() => currentUser?.role === 'admin', [currentUser]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/dashboard');
    }
  }, [isAdmin, navigate]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/tasks');
      setTasks(res.data.data || []);
    } catch (err) {
      addToast('Failed to load tasks', 'error');
      console.error('Failed to fetch tasks', err);
    } finally {
      setLoading(false);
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
      fetchTasks();
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.message || 'Failed to delete task';
      addToast(errorMsg, 'error');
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

  // Filter and search tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const statusMatch = filterStatus === 'all' || task.status === filterStatus;
      const searchMatch = 
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchTerm.toLowerCase());
      return statusMatch && searchMatch;
    });
  }, [tasks, filterStatus, searchTerm]);

  // Calculate stats
  const stats = useMemo(() => ({
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    pending: tasks.filter(t => t.status === 'pending').length,
    users: new Set(tasks.map(t => t.userId)).size
  }), [tasks]);

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">📊 Admin Panel</h1>
            <p style={{ color: 'var(--text-light)', marginTop: '4px' }}>
              Managing <strong>{stats.total}</strong> tasks from <strong>{stats.users}</strong> users
            </p>
          </div>
          <button onClick={handleLogout} className="btn btn-logout">
            Logout
          </button>
        </div>

        {/* Admin Stats */}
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
          <div style={{ background: 'var(--bg)', padding: '16px', borderRadius: '8px', boxShadow: 'var(--shadow-sm)', textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#8b5cf6' }}>{stats.users}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>Active Users</div>
          </div>
        </div>

        {/* Admin Controls */}
        <div className="task-form" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '16px', color: 'var(--text)' }}>Task Management</h3>
          
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
            <input
              type="text"
              placeholder="Search tasks by title or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                flex: 1,
                minWidth: '250px',
                padding: '10px 12px',
                border: '2px solid var(--border)',
                borderRadius: '8px',
                fontSize: '14px',
                background: 'var(--bg-light)'
              }}
            />
            
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              style={{
                padding: '10px 12px',
                border: '2px solid var(--border)',
                borderRadius: '8px',
                fontSize: '14px',
                background: 'var(--bg-light)',
                cursor: 'pointer'
              }}
            >
              <option value="all">All Tasks</option>
              <option value="pending">Pending Only</option>
              <option value="completed">Completed Only</option>
            </select>
          </div>
        </div>

        {/* Tasks List */}
        {loading ? (
          <div className="empty-state">
            <div className="loading" style={{ margin: '0 auto 16px' }}></div>
            <p className="empty-state-text">Loading tasks...</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <p className="empty-state-text">
              {searchTerm || filterStatus !== 'all' 
                ? 'No tasks match your filter' 
                : 'No tasks yet'}
            </p>
          </div>
        ) : (
          <div>
            <p style={{ color: 'var(--text-light)', fontSize: '14px', marginBottom: '12px' }}>
              Showing {filteredTasks.length} of {tasks.length} tasks
            </p>
            <ul className="task-list">
              {filteredTasks.map((task) => (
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
                      <span style={{ marginLeft: '12px', opacity: 0.7, fontSize: '12px', display: 'inline-block', padding: '2px 8px', background: '#8b5cf6', color: 'white', borderRadius: '4px' }}>
                        User ID: {task.userId}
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
          </div>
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

export default AdminDashboard;
