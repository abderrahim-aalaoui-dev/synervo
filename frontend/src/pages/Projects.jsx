import { API_BASE } from "../config";
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  FolderKanban,
  CheckCircle2,
  Clock,
  PauseCircle,
  Eye,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Building2,
  User,
  Flag,
  TrendingUp,
} from "lucide-react";

const API_URL = `${API_BASE}/projects`;
const COMPANIES_URL = `${API_BASE}/companies`;

const emptyForm = {
  name: "",
  company_id: "",
  manager: "",
  start_date: "",
  deadline: "",
  priority: "Medium",
  status: "In Progress",
  progress: 0,
};

const statusColors = {
  "In Progress": {
    color: "#2563eb",
    background: "#eff6ff",
  },
  Completed: {
    color: "#15803d",
    background: "#f0fdf4",
  },
  "On Hold": {
    color: "#b45309",
    background: "#fffbeb",
  },
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState("");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // GET PROJECTS + COMPANIES
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [projectsRes, companiesRes] = await Promise.all([
        fetch(API_URL, { headers: { Accept: "application/json" } }),
        fetch(COMPANIES_URL, { headers: { Accept: "application/json" } }),
      ]);

      const projectsData = await projectsRes.json();
      const companiesData = await companiesRes.json();

      if (!projectsRes.ok) {
        throw new Error(projectsData.message || "Failed to load projects");
      }

      if (!companiesRes.ok) {
        throw new Error(companiesData.message || "Failed to load companies");
      }

      setProjects(projectsData);
      setCompanies(companiesData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const stats = useMemo(() => ({
    total: projects.length,
    progress: projects.filter(
      p => p.status === "In Progress"
    ).length,
    completed: projects.filter(
      p => p.status === "Completed"
    ).length,
    onHold: projects.filter(
      p => p.status === "On Hold"
    ).length,
  }), [projects]);

  const filteredProjects = projects.filter(project => {
    const searchValue = search.toLowerCase();
    const companyName = (project.company?.name || "").toLowerCase();

    const matchesSearch =
      project.name.toLowerCase().includes(searchValue) ||
      companyName.includes(searchValue) ||
      project.manager.toLowerCase().includes(searchValue);

    const matchesFilter =
      filter === "All" || project.status === filter;

    return matchesSearch && matchesFilter;
  });

  const openAdd = () => {
    setSelected(null);
    setForm(emptyForm);
    setModal("add");
  };

  const openEdit = project => {
    setSelected(project);
    setForm({
      name: project.name,
      company_id: project.company_id,
      manager: project.manager,
      start_date: project.start_date,
      deadline: project.deadline,
      priority: project.priority,
      status: project.status,
      progress: project.progress,
    });
    setModal("edit");
  };

  const handleChange = e => {
    const { name, value } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: name === "progress" ? Number(value) : value,
    }));
  };

  // ADD OR UPDATE PROJECT (POST / PUT)
  const handleSubmit = async e => {
    e.preventDefault();

    if (!form.name.trim() || !form.company_id || !form.manager.trim()) {
      window.alert("Please complete all required fields.");
      return;
    }

    if (
      !form.start_date ||
      !form.deadline ||
      form.deadline < form.start_date
    ) {
      window.alert("Please enter valid project dates.");
      return;
    }

    const isEditing = modal === "edit";

    try {
      const response = await fetch(
        isEditing ? `${API_URL}/${selected.id}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            ...form,
            name: form.name.trim(),
            manager: form.manager.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const validationErrors = data.errors
          ? Object.values(data.errors).flat().join("\n")
          : data.message;

        throw new Error(validationErrors || "Operation failed");
      }

      await loadData();

      setModal("");
      setForm(emptyForm);
      setSelected(null);
    } catch (err) {
      window.alert(err.message);
    }
  };

  // DELETE PROJECT (DELETE API)
  const handleDelete = async project => {
    if (!window.confirm(`Delete "${project.name}"?`)) return;

    try {
      const response = await fetch(`${API_URL}/${project.id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });

      if (!response.ok) throw new Error("Delete failed");

      setProjects(prev => prev.filter(p => p.id !== project.id));
    } catch (err) {
      console.error(err);
      window.alert("Error while deleting the project.");
    }
  };

  const statCards = [
    {
      label: "Total Projects",
      value: stats.total,
      icon: FolderKanban,
      color: "#2563eb",
      bg: "#eff6ff",
    },
    {
      label: "In Progress",
      value: stats.progress,
      icon: Clock,
      color: "#d97706",
      bg: "#fffbeb",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      color: "#16a34a",
      bg: "#f0fdf4",
    },
    {
      label: "On Hold",
      value: stats.onHold,
      icon: PauseCircle,
      color: "#dc2626",
      bg: "#fef2f2",
    },
  ];

  return (
    <div style={styles.page}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.title}>Projects</h1>
          <p style={styles.subtitle}>
            Manage and track all your company projects.
          </p>
        </div>

        <button onClick={openAdd} style={styles.addButton}>
          <Plus size={18} />
          Add Project
        </button>
      </div>

      <div style={styles.statsGrid}>
        {statCards.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div style={styles.statCard} key={index}>
              <div>
                <p style={styles.statLabel}>{stat.label}</p>
                <h2 style={styles.statValue}>{stat.value}</h2>
              </div>

              <div style={{
                ...styles.statIcon,
                color: stat.color,
                background: stat.bg,
              }}>
                <Icon size={23} />
              </div>
            </div>
          );
        })}
      </div>

      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <div>
            <h2 style={styles.sectionTitle}>All Projects</h2>
            <p style={styles.subtitle}>
              Overview of your projects and their progress.
            </p>
          </div>
        </div>

        <div style={styles.toolbar}>
          <div style={styles.searchBox}>
            <Search size={18} color="#64748b" />

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search projects..."
              style={styles.searchInput}
            />
          </div>

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            style={styles.filter}
          >
            <option value="All">All Status</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="On Hold">On Hold</option>
          </select>
        </div>

        <div style={styles.tableScroll}>
          {loading && (
            <p style={styles.message}>Loading projects...</p>
          )}

          {error && (
            <p style={{ ...styles.message, color: "red" }}>
              Error: {error}
            </p>
          )}

          {!loading && !error && (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Project</th>
                  <th style={styles.th}>Company</th>
                  <th style={styles.th}>Manager</th>
                  <th style={styles.th}>Deadline</th>
                  <th style={styles.th}>Priority</th>
                  <th style={styles.th}>Progress</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProjects.map(project => (
                  <tr key={project.id}>
                    <td style={styles.td}>
                      <strong>{project.name}</strong>
                    </td>

                    <td style={styles.td}>
                      {project.company?.name || "-"}
                    </td>

                    <td style={styles.td}>
                      {project.manager}
                    </td>

                    <td style={styles.td}>
                      {project.deadline}
                    </td>

                    <td style={styles.td}>
                      <span style={{
                        ...styles.priority,
                        color:
                          project.priority === "High"
                            ? "#dc2626"
                            : project.priority === "Medium"
                            ? "#d97706"
                            : "#15803d",
                      }}>
                        <Flag size={13} />
                        {project.priority}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <div style={styles.progressInfo}>
                        {project.progress}%
                      </div>

                      <div style={styles.progressTrack}>
                        <div style={{
                          ...styles.progressFill,
                          width: `${project.progress}%`,
                          background:
                            project.progress === 100
                              ? "#16a34a"
                              : "#2563eb",
                        }} />
                      </div>
                    </td>

                    <td style={styles.td}>
                      <span style={{
                        ...styles.status,
                        color: statusColors[project.status]?.color,
                        background: statusColors[project.status]?.background,
                      }}>
                        {project.status}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <div style={styles.actions}>
                        <button
                          title="View"
                          onClick={() => {
                            setSelected(project);
                            setModal("view");
                          }}
                          style={styles.actionButton}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => openEdit(project)}
                          style={{
                            ...styles.actionButton,
                            color: "#2563eb",
                          }}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title="Delete"
                          onClick={() => handleDelete(project)}
                          style={{
                            ...styles.actionButton,
                            color: "#dc2626",
                          }}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredProjects.length === 0 && (
                  <tr>
                    <td colSpan="8" style={styles.empty}>
                      No projects found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal === "view" && selected && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h2>Project Details</h2>

              <button
                onClick={() => setModal("")}
                style={styles.closeButton}
              >
                <X />
              </button>
            </div>

            <h3 style={styles.detailName}>{selected.name}</h3>

            <div style={styles.detailsGrid}>
              <p><Building2 size={16} /> Company: {selected.company?.name || "-"}</p>
              <p><User size={16} /> Manager: {selected.manager}</p>
              <p><CalendarDays size={16} /> Start: {selected.start_date}</p>
              <p><CalendarDays size={16} /> Deadline: {selected.deadline}</p>
              <p><Flag size={16} /> Priority: {selected.priority}</p>
              <p><TrendingUp size={16} /> Status: {selected.status}</p>
            </div>

            <p style={styles.detailProgress}>
              Progress: {selected.progress}%
            </p>

            <div style={styles.progressTrack}>
              <div style={{
                ...styles.progressFill,
                width: `${selected.progress}%`,
              }} />
            </div>

            <button
              onClick={() => setModal("")}
              style={styles.saveButton}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {(modal === "add" || modal === "edit") && (
        <div style={styles.overlay}>
          <form onSubmit={handleSubmit} style={styles.modal}>
            <div style={styles.modalHeader}>
              <h2>
                {modal === "add" ? "Add New Project" : "Edit Project"}
              </h2>

              <button
                type="button"
                onClick={() => setModal("")}
                style={styles.closeButton}
              >
                <X />
              </button>
            </div>

            <div style={styles.formGrid}>
              <label style={styles.field}>
                Project Name *
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter project name"
                  style={styles.formInput}
                  required
                />
              </label>

              <label style={styles.field}>
                Company *
                <select
                  name="company_id"
                  value={form.company_id}
                  onChange={handleChange}
                  style={styles.formInput}
                  required
                >
                  <option value="">Select company</option>

                  {companies.map(company => (
                    <option key={company.id} value={company.id}>
                      {company.name}
                    </option>
                  ))}
                </select>
              </label>

              <label style={styles.field}>
                Project Manager *
                <input
                  name="manager"
                  value={form.manager}
                  onChange={handleChange}
                  placeholder="Manager name"
                  style={styles.formInput}
                  required
                />
              </label>

              <label style={styles.field}>
                Priority
                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  style={styles.formInput}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </label>

              <label style={styles.field}>
                Start Date
                <input
                  type="date"
                  name="start_date"
                  value={form.start_date}
                  onChange={handleChange}
                  style={styles.formInput}
                  required
                />
              </label>

              <label style={styles.field}>
                Deadline
                <input
                  type="date"
                  name="deadline"
                  value={form.deadline}
                  onChange={handleChange}
                  style={styles.formInput}
                  required
                />
              </label>

              <label style={styles.field}>
                Status
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  style={styles.formInput}
                >
                  <option>In Progress</option>
                  <option>Completed</option>
                  <option>On Hold</option>
                </select>
              </label>

              <label style={styles.field}>
                Progress: {form.progress}%
                <input
                  type="range"
                  name="progress"
                  min="0"
                  max="100"
                  value={form.progress}
                  onChange={handleChange}
                />
              </label>
            </div>

            <div style={styles.modalActions}>
              <button
                type="button"
                onClick={() => setModal("")}
                style={styles.cancelButton}
              >
                Cancel
              </button>

              <button type="submit" style={styles.saveButton}>
                {modal === "add" ? "Create Project" : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    padding: "28px",
    color: "#1e293b",
    fontFamily: "Arial, sans-serif",
    width: "100%",
    boxSizing: "border-box",
  },

  pageHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
    marginBottom: "25px",
  },

  title: {
    fontSize: "27px",
    fontWeight: "700",
    margin: "0 0 7px",
  },

  subtitle: {
    color: "#64748b",
    fontSize: "13px",
    margin: 0,
  },

  addButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#2563eb",
    color: "white",
    border: "none",
    padding: "11px 17px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "17px",
    marginBottom: "25px",
  },

  statCard: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  statLabel: {
    color: "#64748b",
    fontSize: "13px",
    margin: "0 0 10px",
  },

  statValue: {
    fontSize: "27px",
    margin: 0,
  },

  statIcon: {
    width: "46px",
    height: "46px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: "10px",
  },

  tableCard: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    overflow: "hidden",
  },

  tableHeader: {
    padding: "20px",
  },

  sectionTitle: {
    fontSize: "17px",
    margin: "0 0 7px",
  },

  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    padding: "0 20px 18px",
    flexWrap: "wrap",
  },

  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "0 12px",
    minWidth: "220px",
    flex: 1,
  },

  searchInput: {
    border: "none",
    outline: "none",
    padding: "11px 0",
    width: "100%",
  },

  filter: {
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "10px 13px",
    background: "white",
    color: "#334155",
  },

  tableScroll: {
    overflowX: "auto",
  },

  message: {
    padding: "20px",
    margin: 0,
  },

  table: {
    width: "100%",
    minWidth: "1050px",
    borderCollapse: "collapse",
    textAlign: "left",
  },

  th: {
    background: "#f8fafc",
    color: "#64748b",
    fontSize: "12px",
    padding: "14px 16px",
    whiteSpace: "nowrap",
  },

  td: {
    borderTop: "1px solid #f1f5f9",
    padding: "16px",
    fontSize: "13px",
    whiteSpace: "nowrap",
  },

  priority: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    fontWeight: "600",
  },

  status: {
    display: "inline-block",
    padding: "6px 9px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "600",
  },

  progressInfo: {
    marginBottom: "7px",
    fontSize: "12px",
    color: "#475569",
  },

  progressTrack: {
    height: "7px",
    width: "100px",
    background: "#e2e8f0",
    borderRadius: "10px",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    background: "#2563eb",
    borderRadius: "10px",
  },

  actions: {
    display: "flex",
    gap: "7px",
  },

  actionButton: {
    border: "1px solid #e2e8f0",
    background: "white",
    color: "#64748b",
    borderRadius: "6px",
    padding: "7px",
    cursor: "pointer",
    display: "flex",
  },

  empty: {
    textAlign: "center",
    padding: "35px",
    color: "#64748b",
  },

  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15, 23, 42, 0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "15px",
    zIndex: 1000,
  },

  modal: {
    background: "white",
    borderRadius: "14px",
    padding: "24px",
    width: "100%",
    maxWidth: "650px",
    maxHeight: "90vh",
    overflowY: "auto",
    boxSizing: "border-box",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "22px",
  },

  closeButton: {
    border: "none",
    background: "#f1f5f9",
    borderRadius: "7px",
    padding: "7px",
    cursor: "pointer",
    display: "flex",
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "17px",
  },

  field: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    fontSize: "13px",
    fontWeight: "600",
    color: "#475569",
  },

  formInput: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    outline: "none",
    background: "white",
  },

  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "25px",
  },

  cancelButton: {
    padding: "10px 16px",
    border: "1px solid #cbd5e1",
    background: "white",
    borderRadius: "7px",
    cursor: "pointer",
  },

  saveButton: {
    padding: "10px 17px",
    border: "none",
    background: "#2563eb",
    color: "white",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },

  detailName: {
    fontSize: "20px",
    marginBottom: "20px",
  },

  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "8px",
  },

  detailProgress: {
    marginTop: "25px",
    fontWeight: "600",
    fontSize: "14px",
  },
};