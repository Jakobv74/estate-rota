import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Btn from '../../components/Btn';
import SectionTitle from '../../components/SectionTitle';

const CATEGORIES = ['Estate', 'Rota'];
const PRIORITIES = ['High', 'Medium', 'Low'];
const FILTER_OPTIONS = [
  { label: 'All', value: 'All' },
  { label: '\uD83C\uDF3F Estate', value: 'Estate' },
  { label: '\uD83D\uDCC5 Rota', value: 'Rota' },
];

const priorityColor = (p) => {
  if (p === 'High') return 'red';
  if (p === 'Medium') return 'amber';
  return 'grey';
};

export default function Todo() {
  const { get, post } = useApi();
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  const [completing, setCompleting] = useState(null);

  // Add form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Estate');
  const [newPriority, setNewPriority] = useState('Medium');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = () => {
    setLoading(true);
    get('getTodos')
      .then((data) => setTodos(data.todos || data || []))
      .catch(() => setTodos([]))
      .finally(() => setLoading(false));
  };

  const handleAdd = async () => {
    if (!newTitle.trim()) return;
    setSaving(true);
    try {
      await post('addTodo', { title: newTitle.trim(), category: newCategory, priority: newPriority });
      setNewTitle('');
      setNewCategory('Estate');
      setNewPriority('Medium');
      setShowAdd(false);
      fetchTodos();
    } catch {
      // stay on form
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async (todoId) => {
    setCompleting(todoId);
    try {
      await post('completeTodo', { todoId });
      setTodos((prev) =>
        prev.map((t) => (t.id === todoId ? { ...t, completed: true } : t))
      );
    } catch {
      // ignore
    } finally {
      setCompleting(null);
    }
  };

  const handleDelete = async (todoId) => {
    try {
      await post('deleteTodo', { todoId });
      setTodos((prev) => prev.filter((t) => t.id !== todoId));
    } catch {
      // ignore
    }
  };

  const activeTodos = todos.filter((t) => !t.completed);
  const completedTodos = todos.filter((t) => t.completed);

  const filtered = filter === 'All' ? activeTodos : activeTodos.filter((t) => t.category === filter);

  if (loading) {
    return (
      <div className="screen fade-in" style={{ textAlign: 'center', paddingTop: 60 }}>
        <div style={{ fontSize: '2rem', marginBottom: 12 }}>{'\u23F3'}</div>
        <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Loading to-do list...</div>
      </div>
    );
  }

  return (
    <div className="screen fade-in">
      <SectionTitle
        title="To-Do List"
        action={
          <Btn
            variant={showAdd ? 'ghost' : 'primary'}
            onClick={() => setShowAdd(!showAdd)}
            style={{ minHeight: 48, minWidth: 48, fontSize: '1.4rem', padding: 0 }}
          >
            {showAdd ? '\u2715' : '+'}
          </Btn>
        }
      />

      {/* Add form */}
      {showAdd && (
        <Card style={{ background: 'var(--accent-light)' }}>
          <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 12 }}>Add New Item</div>

          <div className="form-group" style={{ marginBottom: 12 }}>
            <label>What needs doing?</label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Fix fence by south gate"
            />
          </div>

          <div className="form-row" style={{ marginBottom: 12 }}>
            <div className="form-group">
              <label>Category</label>
              <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select value={newPriority} onChange={(e) => setNewPriority(e.target.value)}>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <Btn
            variant="primary"
            fullWidth
            onClick={handleAdd}
            disabled={saving || !newTitle.trim()}
          >
            {saving ? 'Saving...' : 'Save'}
          </Btn>
        </Card>
      )}

      {/* Filter row */}
      <div style={{ display: 'flex', gap: 8 }}>
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFilter(opt.value)}
            style={{
              flex: 1,
              minHeight: 48,
              borderRadius: 12,
              border: filter === opt.value ? '2px solid var(--accent)' : '1px solid var(--border)',
              backgroundColor: filter === opt.value ? 'var(--accent-light)' : 'var(--card)',
              color: filter === opt.value ? 'var(--accent)' : 'var(--text)',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Active todos */}
      {filtered.length === 0 ? (
        <Card>
          <div style={{ textAlign: 'center', padding: 16, color: 'var(--text-muted)', fontWeight: 600 }}>
            {'\u2705'} No items to show. Nice work!
          </div>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((todo) => {
            const isCompleting = completing === todo.id;
            return (
              <Card
                key={todo.id}
                style={{
                  padding: 14,
                  opacity: isCompleting ? 0.5 : 1,
                  transition: 'opacity 0.3s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {/* Checkbox */}
                  <button
                    onClick={() => handleComplete(todo.id)}
                    disabled={isCompleting}
                    style={{
                      width: 32,
                      height: 32,
                      minWidth: 32,
                      borderRadius: 8,
                      border: '2px solid var(--border)',
                      backgroundColor: 'var(--card)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1rem',
                      flexShrink: 0,
                    }}
                    aria-label={`Complete: ${todo.title}`}
                  >
                    {isCompleting ? '\u23F3' : ''}
                  </button>

                  {/* Title */}
                  <div style={{ flex: 1, fontWeight: 700, fontSize: '1rem', lineHeight: 1.4 }}>
                    {todo.title}
                  </div>

                  {/* Priority badge */}
                  <Badge color={priorityColor(todo.priority)}>
                    {todo.priority || 'Medium'}
                  </Badge>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Completed section */}
      {completedTodos.length > 0 && (
        <>
          <button
            onClick={() => setShowCompleted(!showCompleted)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              padding: '8px 0',
              textAlign: 'left',
            }}
          >
            {showCompleted ? '\u25BC' : '\u25B6'} Show completed ({completedTodos.length})
          </button>

          {showCompleted && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {completedTodos.map((todo) => (
                <Card
                  key={todo.id}
                  style={{ padding: 14, opacity: 0.5 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        minWidth: 32,
                        borderRadius: 8,
                        backgroundColor: 'var(--green, #27AE60)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {'\u2713'}
                    </div>
                    <div
                      style={{
                        flex: 1,
                        fontWeight: 600,
                        fontSize: '0.95rem',
                        textDecoration: 'line-through',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {todo.title}
                    </div>
                    <button
                      onClick={() => handleDelete(todo.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        fontSize: '1.1rem',
                        padding: 4,
                      }}
                      aria-label={`Delete: ${todo.title}`}
                    >
                      {'\uD83D\uDDD1\uFE0F'}
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
