import { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./App.css";

const url = `${import.meta.env.VITE_API_URL}/api`;

const CATEGORIES = ["Academic", "Hostel", "Library", "Transport", "Administration", "Fee", "Other"];
const STATUS_COLORS = {
  Pending: "badge-pending",
  "In Progress": "badge-progress",
  Resolved: "badge-resolved",
};

function Avatar({ name }) {
  const initials = name
    ? name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
    : "U";
  return <div className="avatar">{initials}</div>;
}

function Toast({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span className="toast-icon">{t.type === "success" ? "✓" : "✕"}</span>
          {t.message}
        </div>
      ))}
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className={`stat-card ${accent}`}>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

export default function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userName, setUserName] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");

  const [search, setSearch] = useState("");
  const [grievances, setGrievances] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");

  const [editId, setEditId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editCategory, setEditCategory] = useState("");

  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const token = localStorage.getItem("token");
  const toastRef = useRef(0);

  const toast = (message, type = "success") => {
    const id = ++toastRef.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  };

  const register = async () => {
    if (!name || !email || !password) return toast("Fill all fields", "error");
    setAuthLoading(true);
    try {
      await axios.post(`${url}/register`, { name, email, password });
      toast("Registered successfully! Please login.");
      setIsLogin(true);
    } catch {
      toast("Registration failed", "error");
    }
    setAuthLoading(false);
  };

  const login = async () => {
    if (!email || !password) return toast("Fill all fields", "error");
    setAuthLoading(true);
    try {
      const res = await axios.post(`${url}/login`, { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("userName", res.data.name || email.split("@")[0]);
      window.location.reload();
    } catch {
      toast("Invalid credentials", "error");
    }
    setAuthLoading(false);
  };

  const fetchGrievances = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${url}/grievances`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setGrievances(res.data);
    } catch {
      toast("Failed to fetch grievances", "error");
    }
    setLoading(false);
  };

  const addGrievance = async () => {
    if (!title || !description || !category) return toast("Fill all fields", "error");
    try {
      await axios.post(
        `${url}/grievances`,
        { title, description, category },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTitle(""); setDescription(""); setCategory("");
      setFormOpen(false);
      toast("Grievance submitted!");
      fetchGrievances();
    } catch {
      toast("Failed to submit", "error");
    }
  };

  const deleteGrievance = async (id) => {
    if (!window.confirm("Delete this grievance?")) return;
    try {
      await axios.delete(`${url}/grievances/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast("Grievance deleted.");
      fetchGrievances();
    } catch {
      toast("Delete failed", "error");
    }
  };

  const resolveGrievance = async (id) => {
    try {
      await axios.put(
        `${url}/grievances/${id}`,
        { status: "Resolved" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast("Marked as Resolved!");
      fetchGrievances();
    } catch {
      toast("Update failed", "error");
    }
  };

  const openEdit = (item) => {
    setEditId(item._id);
    setEditTitle(item.title);
    setEditDesc(item.description);
    setEditCategory(item.category);
  };

  const saveEdit = async () => {
    try {
      await axios.put(
        `${url}/grievances/${editId}`,
        { title: editTitle, description: editDesc, category: editCategory },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEditId(null);
      toast("Updated successfully!");
      fetchGrievances();
    } catch {
      toast("Update failed", "error");
    }
  };

  const searchGrievance = async () => {
    if (!search.trim()) return fetchGrievances();
    try {
      const res = await axios.get(`${url}/grievances/search/${search}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setGrievances(res.data);
    } catch {
      toast("Search failed", "error");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    window.location.reload();
  };

  useEffect(() => {
    if (token) {
      setUserName(localStorage.getItem("userName") || "User");
      fetchGrievances();
    }
  }, []);

  useEffect(() => {
    let result = grievances;
    if (filterStatus !== "All") result = result.filter((g) => g.status === filterStatus);
    if (filterCategory !== "All") result = result.filter((g) => g.category === filterCategory);
    setFiltered(result);
  }, [grievances, filterStatus, filterCategory]);

  const stats = {
    total: grievances.length,
    pending: grievances.filter((g) => g.status === "Pending").length,
    resolved: grievances.filter((g) => g.status === "Resolved").length,
    inProgress: grievances.filter((g) => g.status === "In Progress").length,
  };

  // --- AUTH SCREEN ---
  if (!token) {
    return (
      <div className="auth-root">
        <Toast toasts={toasts} />
        <div className="auth-left">
          <div className="auth-brand">
            <div className="brand-icon">SGS</div>
            <h1>Student Grievance System</h1>
            <p>A transparent platform for students to raise, track and resolve their concerns efficiently.</p>
          </div>
          <div className="auth-features">
            {["Submit grievances anytime", "Track real-time status", "Secure & confidential"].map((f) => (
              <div className="auth-feature" key={f}>
                <span className="feature-dot" /> {f}
              </div>
            ))}
          </div>
        </div>

        <div className="auth-right">
          <div className="auth-box">
            <div className="auth-tabs">
              <button className={isLogin ? "tab-active" : ""} onClick={() => setIsLogin(true)}>Sign In</button>
              <button className={!isLogin ? "tab-active" : ""} onClick={() => setIsLogin(false)}>Register</button>
            </div>

            <h2>{isLogin ? "Welcome back" : "Create account"}</h2>
            <p className="auth-sub">{isLogin ? "Sign in to your account to continue" : "Join the grievance portal"}</p>

            {!isLogin && (
              <div className="field">
                <label>Full Name</label>
                <input placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            )}

            <div className="field">
              <label>Email Address</label>
              <input placeholder="you@university.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div className="field">
              <label>Password</label>
              <div className="password-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (isLogin ? login() : register())}
                />
                <button className="pw-toggle" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button className="btn-primary btn-full" onClick={isLogin ? login : register} disabled={authLoading}>
              {authLoading ? <span className="spinner" /> : isLogin ? "Sign In" : "Create Account"}
            </button>

            <p className="auth-switch">
              {isLogin ? "New here? " : "Already have an account? "}
              <span onClick={() => setIsLogin(!isLogin)}>{isLogin ? "Register" : "Sign in"}</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // --- DASHBOARD ---
  return (
    <div className="dashboard-root">
      <Toast toasts={toasts} />

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon sm">SGS</div>
          <span>Grievance Portal</span>
        </div>
        <nav className="sidebar-nav">
          <a className="nav-item active">Dashboard</a>
          <a className="nav-item" onClick={() => setFormOpen(true)}>New Grievance</a>
        </nav>
        <div className="sidebar-footer">
          <Avatar name={userName} />
          <div className="sidebar-user">
            <span className="user-name">{userName}</span>
            <span className="user-role">Student</span>
          </div>
          <button className="btn-logout" onClick={logout} title="Logout">⏻</button>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        {/* Header */}
        <header className="main-header">
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-sub">Manage your grievances</p>
          </div>
          <button className="btn-primary" onClick={() => setFormOpen(true)}>+ New Grievance</button>
        </header>

        {/* Stats */}
        <div className="stats-grid">
          <StatCard label="Total" value={stats.total} accent="accent-blue" />
          <StatCard label="Pending" value={stats.pending} accent="accent-amber" />
          <StatCard label="In Progress" value={stats.inProgress} accent="accent-purple" />
          <StatCard label="Resolved" value={stats.resolved} accent="accent-green" />
        </div>

        {/* Search + Filter bar */}
        <div className="toolbar">
          <div className="search-wrap">
            <span className="search-icon">⌕</span>
            <input
              className="search-input"
              placeholder="Search grievances..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && searchGrievance()}
            />
            {search && (
              <button className="search-clear" onClick={() => { setSearch(""); fetchGrievances(); }}>×</button>
            )}
          </div>
          <button className="btn-outline" onClick={searchGrievance}>Search</button>
          <button className="btn-ghost" onClick={() => { setSearch(""); fetchGrievances(); }}>Reset</button>

          <div className="filter-group">
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="All">All Status</option>
              <option>Pending</option>
              <option>In Progress</option>
              <option>Resolved</option>
            </select>
            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Grievance cards */}
        {loading ? (
          <div className="loader-wrap"><div className="loader" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No grievances found</h3>
            <p>Submit a new grievance to get started.</p>
            <button className="btn-primary" onClick={() => setFormOpen(true)}>Submit Grievance</button>
          </div>
        ) : (
          <div className="cards-grid">
            {filtered.map((item) => (
              <div className="grievance-card" key={item._id}>
                {editId === item._id ? (
                  <div className="edit-form">
                    <input className="edit-input" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                    <textarea className="edit-textarea" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={3} />
                    <select className="edit-select" value={editCategory} onChange={(e) => setEditCategory(e.target.value)}>
                      {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                    <div className="edit-actions">
                      <button className="btn-primary sm" onClick={saveEdit}>Save</button>
                      <button className="btn-ghost sm" onClick={() => setEditId(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="card-header">
                      <span className="card-category">{item.category}</span>
                      <span className={`badge ${STATUS_COLORS[item.status] || "badge-pending"}`}>{item.status}</span>
                    </div>
                    <h3 className="card-title">{item.title}</h3>
                    <p className="card-desc">{item.description}</p>
                    <div className="card-footer">
                      <div className="card-actions">
                        {item.status !== "Resolved" && (
                          <button className="btn-resolve" onClick={() => resolveGrievance(item._id)} title="Mark Resolved">✓ Resolve</button>
                        )}
                        <button className="btn-edit" onClick={() => openEdit(item)} title="Edit">✎ Edit</button>
                        <button className="btn-delete" onClick={() => deleteGrievance(item._id)} title="Delete">✕</button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* New Grievance Modal */}
      {formOpen && (
        <div className="modal-overlay" onClick={() => setFormOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>New Grievance</h2>
              <button className="modal-close" onClick={() => setFormOpen(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="field">
                <label>Title <span className="req">*</span></label>
                <input placeholder="Brief title of your grievance" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="field">
                <label>Category <span className="req">*</span></label>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Description <span className="req">*</span></label>
                <textarea
                  placeholder="Describe your issue in detail..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-ghost" onClick={() => setFormOpen(false)}>Cancel</button>
              <button className="btn-primary" onClick={addGrievance}>Submit Grievance</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
