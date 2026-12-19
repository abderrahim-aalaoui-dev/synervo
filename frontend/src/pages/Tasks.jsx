import { API_BASE } from "../config";
import { useEffect, useMemo, useState } from "react";
import {
  Search, Plus, CheckSquare, Clock, CircleCheck,
  AlertCircle, Pencil, Trash2, Eye, X,
  CalendarDays, User, FolderKanban
} from "lucide-react";

const API_URL = `${API_BASE}/tasks`;
const PROJECTS_URL = `${API_BASE}/projects`;

const emptyForm = {
  title: "",
  project_id: "",
  assigned_to: "",
  priority: "Medium",
  status: "To Do",
  deadline: "",
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  // GET TASKS + PROJECTS
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [tasksRes, projectsRes] = await Promise.all([
        fetch(API_URL, { headers: { Accept: "application/json" } }),
        fetch(PROJECTS_URL, { headers: { Accept: "application/json" } }),
      ]);

      const tasksData = await tasksRes.json();
      const projectsData = await projectsRes.json();

      if (!tasksRes.ok) {
        throw new Error(tasksData.message || "Failed to load tasks");
      }

      if (!projectsRes.ok) {
        throw new Error(projectsData.message || "Failed to load projects");
      }

      setTasks(tasksData);
      setProjects(projectsData);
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
    total: tasks.length,
    todo: tasks.filter(t => t.status === "To Do").length,
    progress: tasks.filter(t => t.status === "In Progress").length,
    completed: tasks.filter(t => t.status === "Completed").length,
  }), [tasks]);

  const filteredTasks = tasks.filter(task => {
    const term = search.toLowerCase();
    const projectName = (task.project?.name || "").toLowerCase();

    const matchesSearch =
      task.title.toLowerCase().includes(term) ||
      projectName.includes(term) ||
      task.assigned_to.toLowerCase().includes(term);

    const matchesFilter =
      filter === "All" || task.status === filter;

    return matchesSearch && matchesFilter;
  });

  const openAdd = () => {
    setForm({ ...emptyForm });
    setEditingId(null);
    setModal("form");
  };

  const openEdit = task => {
    setForm({
      title: task.title,
      project_id: task.project_id,
      assigned_to: task.assigned_to,
      priority: task.priority,
      status: task.status,
      deadline: task.deadline || "",
    });
    setEditingId(task.id);
    setModal("form");
  };

  // ADD OR UPDATE TASK (POST / PUT)
  const handleSubmit = async e => {
    e.preventDefault();

    const isEditing = editingId !== null;

    try {
      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            ...form,
            title: form.title.trim(),
            assigned_to: form.assigned_to.trim(),
            deadline: form.deadline || null,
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
      setEditingId(null);
      setForm({ ...emptyForm });
    } catch (err) {
      window.alert(err.message);
    }
  };

  // DELETE TASK (DELETE API)
  const deleteTask = async id => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });

      if (!response.ok) throw new Error("Delete failed");

      setTasks(prev => prev.filter(task => task.id !== id));
    } catch (err) {
      console.error(err);
      window.alert("Error while deleting the task.");
    }
  };

  const closeModal = () => {
    setModal("");
    setSelectedTask(null);
  };

  return (
    <div className="tasks-page">

      <div className="tasks-heading">
        <div>
          <span className="tasks-eyebrow">WORKSPACE / TASKS</span>
          <h1>Tasks Management</h1>
          <p>Organize, assign and track your team's tasks.</p>
        </div>

        <button className="tasks-add-btn" onClick={openAdd}>
          <Plus size={18} />
          Add New Task
        </button>
      </div>

      <div className="tasks-stats">

        <div className="tasks-stat-card">
          <div className="tasks-stat-icon blue">
            <CheckSquare size={22} />
          </div>
          <div>
            <p>Total Tasks</p>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="tasks-stat-card">
          <div className="tasks-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <p>To Do</p>
            <h2>{stats.todo}</h2>
          </div>
        </div>

        <div className="tasks-stat-card">
          <div className="tasks-stat-icon purple">
            <AlertCircle size={22} />
          </div>
          <div>
            <p>In Progress</p>
            <h2>{stats.progress}</h2>
          </div>
        </div>

        <div className="tasks-stat-card">
          <div className="tasks-stat-icon green">
            <CircleCheck size={22} />
          </div>
          <div>
            <p>Completed</p>
            <h2>{stats.completed}</h2>
          </div>
        </div>

      </div>

      <div className="tasks-table-card">

        <div className="tasks-table-heading">
          <div>
            <h2>All Tasks</h2>
            <p>Manage and monitor your team's work.</p>
          </div>

          <div className="tasks-table-tools">
            <div className="tasks-search">
              <Search size={18} />
              <input
                placeholder="Search tasks..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <select
              className="tasks-filter"
              value={filter}
              onChange={e => setFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="tasks-table-scroll">
          {loading && (
            <p style={{ padding: "20px" }}>Loading tasks...</p>
          )}

          {error && (
            <p style={{ color: "red", padding: "20px" }}>
              Error: {error}
            </p>
          )}

          {!loading && !error && (
            <table className="tasks-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Project</th>
                  <th>Assigned To</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Deadline</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTasks.map(task => (
                  <tr key={task.id}>
                    <td className="task-title-cell">{task.title}</td>

                    <td>
                      <span className="task-project">
                        <FolderKanban size={15} />
                        {task.project?.name || "—"}
                      </span>
                    </td>

                    <td>
                      <span className="task-assignee">
                        <User size={15} />
                        {task.assigned_to}
                      </span>
                    </td>

                    <td>
                      <span className={`task-priority ${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    </td>

                    <td>
                      <span className={`task-status ${
                        task.status === "To Do"
                          ? "todo"
                          : task.status === "In Progress"
                          ? "progress"
                          : "completed"
                      }`}>
                        {task.status}
                      </span>
                    </td>

                    <td>
                      <span className="task-deadline">
                        <CalendarDays size={15} />
                        {task.deadline || "—"}
                      </span>
                    </td>

                    <td>
                      <div className="tasks-actions">
                        <button
                          className="action-view"
                          onClick={() => {
                            setSelectedTask(task);
                            setModal("view");
                          }}
                        >
                          <Eye size={16} /> View
                        </button>

                        <button
                          className="action-edit"
                          onClick={() => openEdit(task)}
                        >
                          <Pencil size={16} /> Edit
                        </button>

                        <button
                          className="action-delete"
                          onClick={() => deleteTask(task.id)}
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredTasks.length === 0 && (
                  <tr>
                    <td colSpan="7" className="tasks-empty">
                      No tasks found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="tasks-table-footer">
          Showing {filteredTasks.length} of {tasks.length} tasks
        </div>
      </div>

      {modal === "form" && (
        <div className="tasks-modal-overlay" onClick={closeModal}>
          <div
            className="tasks-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="tasks-modal-heading">
              <div>
                <h2>{editingId !== null ? "Edit Task" : "Create New Task"}</h2>
                <p>Fill in the information below.</p>
              </div>

              <button type="button" className="tasks-close-btn" onClick={closeModal}>
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="tasks-form-grid">

                <div className="tasks-form-group full">
                  <label>Task Title *</label>
                  <input
                    required
                    value={form.title}
                    placeholder="Enter task title"
                    onChange={e => setForm({ ...form, title: e.target.value })}
                  />
                </div>

                <div className="tasks-form-group">
                  <label>Project *</label>
                  <select
                    required
                    value={form.project_id}
                    onChange={e => setForm({ ...form, project_id: e.target.value })}
                  >
                    <option value="">Select project</option>

                    {projects.map(project => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="tasks-form-group">
                  <label>Assigned To *</label>
                  <input
                    required
                    value={form.assigned_to}
                    placeholder="Employee name"
                    onChange={e => setForm({ ...form, assigned_to: e.target.value })}
                  />
                </div>

                <div className="tasks-form-group">
                  <label>Priority</label>
                  <select
                    value={form.priority}
                    onChange={e => setForm({ ...form, priority: e.target.value })}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>

                <div className="tasks-form-group">
                  <label>Status</label>
                  <select
                    value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value })}
                  >
                    <option>To Do</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </div>

                <div className="tasks-form-group full">
                  <label>Deadline</label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={e => setForm({ ...form, deadline: e.target.value })}
                  />
                </div>

              </div>

              <div className="tasks-modal-actions">
                <button type="button" className="tasks-cancel-btn" onClick={closeModal}>
                  Cancel
                </button>

                <button type="submit" className="tasks-save-btn">
                  {editingId !== null ? "Save Changes" : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modal === "view" && selectedTask && (
        <div className="tasks-modal-overlay" onClick={closeModal}>
          <div
            className="tasks-modal tasks-view-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="tasks-modal-heading">
              <div>
                <h2>Task Details</h2>
                <p>Complete information about this task.</p>
              </div>

              <button className="tasks-close-btn" onClick={closeModal}>
                <X size={21} />
              </button>
            </div>

            <div className="tasks-details">
              <div><span>Task Title</span><strong>{selectedTask.title}</strong></div>
              <div><span>Project</span><strong>{selectedTask.project?.name || "—"}</strong></div>
              <div><span>Assigned To</span><strong>{selectedTask.assigned_to}</strong></div>
              <div><span>Priority</span><strong>{selectedTask.priority}</strong></div>
              <div><span>Status</span><strong>{selectedTask.status}</strong></div>
              <div><span>Deadline</span><strong>{selectedTask.deadline || "—"}</strong></div>
            </div>

            <div className="tasks-modal-actions">
              <button className="tasks-cancel-btn" onClick={closeModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}