import { useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, CircleUserRound, ClipboardList, LogOut, Search, Sparkles, Target, TrendingUp } from "lucide-react";
import api from "./api";
import AuthScreen from "./components/AuthScreen";
import TaskForm from "./components/TaskForm";
import TaskItem from "./components/TaskItem";

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("taskflow_token"));
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [message, setMessage] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    api.get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => signOut())
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    if (!token || !user) return;
    loadTasks();
  }, [token, user]);

  async function loadTasks() {
    try {
      const { data } = await api.get("/tasks");
      setTasks(data);
    } catch (error) {
      if (error.response?.status === 401) signOut();
      else setMessage(error.response?.data?.message || "Could not load your tasks.");
    }
  }

  async function authenticate(mode, form) {
    setAuthBusy(true); setAuthError("");
    try {
      const { data } = await api.post(`/auth/${mode}`, form);
      localStorage.setItem("taskflow_token", data.token);
      setToken(data.token); setUser(data.user);
    } catch (error) {
      setAuthError(error.response?.data?.message || "Could not connect. Please try again.");
    } finally { setAuthBusy(false); }
  }

  function signOut() {
    localStorage.removeItem("taskflow_token");
    setToken(null); setUser(null); setTasks([]); setEditingTask(null);
  }

  async function saveTask(form) {
    setMessage("");
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, form);
        setEditingTask(null);
        setMessage("Your changes have been saved.");
      } else {
        await api.post("/tasks", form);
        setMessage("Task added. Nice one!");
      }
      await loadTasks();
      return true;
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not save this task.");
      return false;
    }
  }

  async function toggleTask(task) {
    try {
      await api.put(`/tasks/${task._id}`, { status: task.status === "Completed" ? "Pending" : "Completed" });
      await loadTasks();
    } catch (error) { setMessage(error.response?.data?.message || "Could not update task."); }
  }

  async function deleteTask(id) {
    if (!window.confirm("Delete this task? This cannot be undone.")) return;
    try {
      await api.delete(`/tasks/${id}`);
      if (editingTask?._id === id) setEditingTask(null);
      await loadTasks();
      setMessage("Task deleted.");
    } catch (error) { setMessage(error.response?.data?.message || "Could not delete task."); }
  }

  const completed = tasks.filter((task) => task.status === "Completed").length;
  const pending = tasks.length - completed;
  const highPriority = tasks.filter((task) => task.priority === "High" && task.status === "Pending").length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || task.title.toLowerCase().includes(query) || (task.description || "").toLowerCase().includes(query);
    const matchesFilter = filter === "All" || task.status === filter;
    return matchesSearch && matchesFilter;
  }), [tasks, search, filter]);

  if (loading) return <div className="screen-loading"><div className="loader" /><p>Getting your workspace ready…</p></div>;
  if (!token || !user) return <AuthScreen onAuthenticate={authenticate} busy={authBusy} error={authError} />;

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="TaskFlow home"><span className="brand-mark"><CheckCircle2 size={21} /></span>TaskFlow</a>
        <div className="topbar-right"><span className="user-greeting"><CircleUserRound size={17} />{user.name}</span><button className="signout-button" onClick={signOut}><LogOut size={16} /><span>Sign out</span></button></div>
      </header>

      <main className="page-wrap">
        <section className="welcome-row">
          <div><span className="eyebrow"><Sparkles size={13} /> YOUR PERSONAL WORKSPACE</span><h1>Good to see you, {user.name.split(" ")[0]}.</h1><p>A little progress each day adds up to big results.</p></div>
          <div className="date-note">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</div>
        </section>

        <section className="stats-grid">
          <div className="stat-card"><span className="stat-icon icon-violet"><ClipboardList size={20} /></span><div><span className="stat-label">Total tasks</span><strong>{tasks.length}</strong><small>Across your workspace</small></div></div>
          <div className="stat-card"><span className="stat-icon icon-amber"><Target size={20} /></span><div><span className="stat-label">To do</span><strong>{pending}</strong><small>Still on your list</small></div></div>
          <div className="stat-card"><span className="stat-icon icon-green"><CheckCircle2 size={20} /></span><div><span className="stat-label">Completed</span><strong>{completed}</strong><small>Things you've finished</small></div></div>
          <div className="stat-card"><span className="stat-icon icon-rose"><AlertCircle size={20} /></span><div><span className="stat-label">High priority</span><strong>{highPriority}</strong><small>Pending and important</small></div></div>
        </section>

        <section className="workspace-grid">
          <aside className="form-column"><TaskForm editingTask={editingTask} onSave={saveTask} onCancel={() => setEditingTask(null)} /><div className="progress-card"><div className="progress-title"><span><TrendingUp size={17} /> Your progress</span><strong>{progress}%</strong></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div><p>{tasks.length ? `${completed} of ${tasks.length} tasks completed` : "Add your first task to start building momentum."}</p></div></aside>

          <section className="tasks-panel">
            <div className="tasks-heading"><div><span className="eyebrow">YOUR DAY, IN FOCUS</span><h2>My tasks <span className="count-pill">{visibleTasks.length}</span></h2><p>Keep the important things moving.</p></div></div>
            <div className="task-toolbar"><label className="search-field"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search your tasks…" /></label><div className="filter-tabs">{["All", "Pending", "Completed"].map((item) => <button key={item} className={filter === item ? "filter-active" : ""} onClick={() => setFilter(item)}>{item}</button>)}</div></div>
            {message && <div className="notice" role="status">{message}<button onClick={() => setMessage("")} aria-label="Dismiss message">×</button></div>}
            <div className="task-list">
              {visibleTasks.length ? visibleTasks.map((task) => <TaskItem key={task._id} task={task} onToggle={toggleTask} onEdit={setEditingTask} onDelete={deleteTask} />) : <div className="empty-state"><span className="empty-icon"><ClipboardList size={25} /></span><h3>{search || filter !== "All" ? "No matching tasks" : "Your list is clear"}</h3><p>{search || filter !== "All" ? "Try changing your search or filter." : "Add a task on the left and it will show up here."}</p></div>}
            </div>
          </section>
        </section>
        <footer className="page-footer">Made for focused days <span>·</span> TaskFlow</footer>
      </main>
    </div>
  );
}
