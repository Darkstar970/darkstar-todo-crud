import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, Check, CheckCheck, Circle, ClipboardList, LoaderCircle, Pencil, Plus, RefreshCw, Search, Sparkles, Trash2, X } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || '';
async function request(path, options = {}) {
  const response = await fetch(`${API}/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

export default function App() {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadTodos = useCallback(async () => {
    setLoading(true);
    try {
      const suffix = filter === 'all' ? '' : `?completed=${filter === 'done'}`;
      setTodos(await request(`/todos${suffix}`));
      setError('');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { loadTodos(); }, [loadTodos]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 2600);
    return () => clearTimeout(timer);
  }, [notice]);

  const stats = useMemo(() => ({
    total: todos.length,
    done: todos.filter((todo) => todo.is_completed).length,
    pending: todos.filter((todo) => !todo.is_completed).length,
  }), [todos]);
  const visibleTodos = useMemo(() => todos.filter((todo) =>
    `${todo.title} ${todo.description || ''}`.toLowerCase().includes(search.toLowerCase())
  ), [todos, search]);

  async function createTodo(event) {
    event.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await request('/todos', { method: 'POST', body: JSON.stringify({ title: title.trim(), description: description.trim() || null }) });
      setTitle(''); setDescription(''); setNotice('Task added successfully.'); await loadTodos();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function toggleTodo(todo) {
    try {
      const updated = await request(`/todos/${todo.id}`, { method: 'PATCH', body: JSON.stringify({ is_completed: !todo.is_completed }) });
      setTodos((current) => filter === 'all' ? current.map((item) => item.id === todo.id ? updated : item) : current.filter((item) => item.id !== todo.id));
      setNotice(updated.is_completed ? 'Task completed.' : 'Task moved back to pending.');
    } catch (err) { setError(err.message); }
  }

  function beginEdit(todo) {
    setEditingId(todo.id); setEditTitle(todo.title); setEditDescription(todo.description || '');
  }
  async function saveEdit(id) {
    if (!editTitle.trim()) { setError('A task title is required.'); return; }
    try {
      const updated = await request(`/todos/${id}`, { method: 'PATCH', body: JSON.stringify({ title: editTitle.trim(), description: editDescription.trim() || null }) });
      setTodos((current) => current.map((item) => item.id === id ? updated : item));
      setEditingId(null); setNotice('Changes saved.');
    } catch (err) { setError(err.message); }
  }
  async function deleteTodo(id) {
    if (!window.confirm('Delete this task permanently?')) return;
    try {
      await request(`/todos/${id}`, { method: 'DELETE' });
      setTodos((current) => current.filter((item) => item.id !== id)); setNotice('Task deleted.');
    } catch (err) { setError(err.message); }
  }

  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="#top" aria-label="DARKSTAR TODO home"><span className="brand-mark"><Activity size={19}/></span><span>DARKSTAR<span className="brand-accent"> / TASKS</span></span></a>
      <span className="top-status"><span className="status-dot"/> WORKSPACE ACTIVE</span>
    </header>

    <section className="hero" id="top">
      <div className="eyebrow"><Sparkles size={14}/> YOUR PERSONAL COMMAND CENTER</div>
      <h1>Make space for<br/><span>what matters.</span></h1>
      <p className="hero-copy">One clear list. Less noise. Keep moving forward.</p>
      <div className="stats-grid">
        <article className="stat-card"><span className="stat-label">ALL TASKS</span><strong>{stats.total}</strong><span className="stat-foot">In this view</span></article>
        <article className="stat-card"><span className="stat-label">IN PROGRESS</span><strong>{stats.pending}</strong><span className="stat-foot">Still to do</span></article>
        <article className="stat-card"><span className="stat-label">COMPLETED</span><strong>{stats.done}</strong><span className="stat-foot">Nice work</span></article>
      </div>
    </section>

    <section className="workspace">
      <div className="section-heading"><div><div className="eyebrow">01 / CAPTURE</div><h2>Add a task</h2></div><span className="section-icon"><Plus size={19}/></span></div>
      <form className="create-form" onSubmit={createTodo}>
        <label className="field-label" htmlFor="new-title">TASK TITLE <span>*</span></label>
        <input id="new-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={255} placeholder="What needs to get done?" required />
        <label className="field-label" htmlFor="new-description">DESCRIPTION <small>OPTIONAL</small></label>
        <textarea id="new-description" value={description} onChange={(e) => setDescription(e.target.value)} rows="2" placeholder="Add a few details..." />
        <div className="form-bottom"><span className="hint">Keep it clear. Start small.</span><button className="primary-btn" disabled={saving || !title.trim()} type="submit">{saving ? <LoaderCircle className="spin" size={16}/> : <Plus size={16}/>} Add task</button></div>
      </form>
    </section>

    <section className="task-section">
      <div className="section-heading list-heading"><div><div className="eyebrow">02 / EXECUTE</div><h2>Your tasks <span className="count-pill">{visibleTodos.length}</span></h2></div><button className="icon-btn refresh-btn" onClick={loadTodos} title="Refresh tasks" aria-label="Refresh tasks"><RefreshCw size={17}/></button></div>
      <div className="toolbar">
        <div className="filters" role="group" aria-label="Filter tasks">
          {[['all','All'],['pending','Pending'],['done','Completed']].map(([value,label]) => <button key={value} onClick={() => setFilter(value)} className={`filter-btn ${filter === value ? 'active' : ''}`}>{label}</button>)}
        </div>
        <label className="search-box"><Search size={16}/><input aria-label="Search tasks" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." /></label>
      </div>

      {error && <div className="alert" role="alert"><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss error"><X size={16}/></button></div>}
      {notice && <div className="notice" role="status"><Check size={15}/>{notice}</div>}
      <div className="task-list">
        {loading ? <div className="empty-state"><LoaderCircle className="spin" size={25}/><p>Loading your tasks...</p></div>
        : visibleTodos.length === 0 ? <div className="empty-state"><ClipboardList size={30}/><h3>{search ? 'No matching tasks' : 'Nothing on your list yet'}</h3><p>{search ? 'Try another search term.' : 'Add your first task above and build momentum.'}</p></div>
        : visibleTodos.map((todo) => <article className={`task-card ${todo.is_completed ? 'is-done' : ''}`} key={todo.id}>
          <button className={`check-btn ${todo.is_completed ? 'checked' : ''}`} onClick={() => toggleTodo(todo)} aria-label={todo.is_completed ? 'Mark as pending' : 'Mark as completed'}>{todo.is_completed ? <Check size={15}/> : <Circle size={19}/>}</button>
          {editingId === todo.id ? <div className="edit-fields"><input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} maxLength={255} aria-label="Edit task title"/><textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} rows="2" aria-label="Edit task description"/><div className="edit-actions"><button className="text-btn" onClick={() => setEditingId(null)}>Cancel</button><button className="mini-primary" onClick={() => saveEdit(todo.id)}>Save changes</button></div></div>
          : <div className="task-content"><h3>{todo.title}</h3>{todo.description && <p>{todo.description}</p>}<span className="task-date">ADDED {new Date(todo.created_at).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}</span></div>}
          {editingId !== todo.id && <div className="task-actions"><button className="icon-btn" onClick={() => beginEdit(todo)} title="Edit task" aria-label="Edit task"><Pencil size={16}/></button><button className="icon-btn delete-btn" onClick={() => deleteTodo(todo.id)} title="Delete task" aria-label="Delete task"><Trash2 size={16}/></button></div>}
        </article>)}
      </div>
    </section>
    <footer><span>DARKSTAR / TASKS</span><span>BUILT FOR FOCUS <span className="footer-star">✳</span></span></footer>
  </main>;
}
