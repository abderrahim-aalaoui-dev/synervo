import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  FolderKanban,
  CheckCircle2,
  Users,
  TrendingUp,
  CalendarDays,
  Clock3,
  CircleDot,
} from "lucide-react";

import { API_BASE } from "../config";

const progressColors = ["blue", "purple", "green"];

// "5 minutes ago", "2 hours ago", "3 days ago"
function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString)) / 1000);

  if (Number.isNaN(seconds) || seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;

  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

function formatDeadline(dateString) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

async function getJson(path) {
  const response = await fetch(`${API_BASE}/${path}`, {
    headers: { Accept: "application/json" },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `Failed to load ${path}`);
  }

  return data;
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [companiesData, projectsData, tasksData, employeesData] =
          await Promise.all([
            getJson("companies"),
            getJson("projects"),
            getJson("tasks"),
            getJson("employees"),
          ]);

        setCompanies(companiesData);
        setProjects(projectsData);
        setTasks(tasksData);
        setEmployees(employeesData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  // STATISTICS
  const stats = useMemo(() => {
    const activeCompanies = companies.filter(
      (company) => company.status === "Active"
    ).length;

    const projectsInProgress = projects.filter(
      (project) => project.status === "In Progress"
    ).length;

    const completedTasks = tasks.filter(
      (task) => task.status === "Completed"
    ).length;

    const activeEmployees = employees.filter(
      (employee) => employee.status === "Active"
    ).length;

    return [
      {
        title: "Total Companies",
        value: companies.length,
        change: `${activeCompanies} active`,
        note: "Registered on SYNERVO",
        icon: Building2,
        color: "blue",
      },
      {
        title: "Active Projects",
        value: projectsInProgress,
        change: `${projects.length} total`,
        note: "Currently in progress",
        icon: FolderKanban,
        color: "purple",
      },
      {
        title: "Completed Tasks",
        value: completedTasks,
        change: `${tasks.length} total`,
        note: "Finished so far",
        icon: CheckCircle2,
        color: "green",
      },
      {
        title: "Team Members",
        value: employees.length,
        change: `${activeEmployees} active`,
        note: "Across all departments",
        icon: Users,
        color: "orange",
      },
    ];
  }, [companies, projects, tasks, employees]);

  // RECENT ACTIVITY (latest created records)
  const activities = useMemo(() => {
    const items = [
      ...companies.map((company) => ({
        title: "New company registered",
        description: `${company.name} joined SYNERVO`,
        createdAt: company.created_at,
        icon: Building2,
      })),
      ...projects.map((project) => ({
        title: "New project created",
        description: project.name,
        createdAt: project.created_at,
        icon: FolderKanban,
      })),
      ...tasks.map((task) => ({
        title: "Task assigned",
        description: `${task.title} assigned to ${task.assigned_to}`,
        createdAt: task.created_at,
        icon: CircleDot,
      })),
      ...employees.map((employee) => ({
        title: "New team member",
        description: `${employee.name} joined the ${employee.department} team`,
        createdAt: employee.created_at,
        icon: Users,
      })),
    ];

    return items
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 4);
  }, [companies, projects, tasks, employees]);

  // TASKS BY STATUS (chart)
  const chartData = useMemo(() => {
    const total = tasks.length;

    return ["To Do", "In Progress", "Completed"].map((status) => {
      const count = tasks.filter((task) => task.status === status).length;

      return {
        label: status,
        count,
        value: total === 0 ? 0 : Math.round((count / total) * 100),
      };
    });
  }, [tasks]);

  // PROJECT PROGRESS
  const progressProjects = useMemo(() => {
    return projects
      .filter((project) => project.status === "In Progress")
      .sort((a, b) => b.progress - a.progress)
      .slice(0, 3);
  }, [projects]);

  // UPCOMING DEADLINES
  const deadlines = useMemo(() => {
    return tasks
      .filter((task) => task.status !== "Completed" && task.deadline)
      .sort((a, b) => a.deadline.localeCompare(b.deadline))
      .slice(0, 3);
  }, [tasks]);

  const currentMonth = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  if (loading) {
    return <p style={{ padding: "24px" }}>Loading dashboard...</p>;
  }

  if (error) {
    return (
      <p style={{ color: "red", padding: "24px" }}>
        Error: {error}
      </p>
    );
  }

  return (
    <div className="sy-dashboard">

      {/* Welcome Section */}
      <div className="sy-welcome">
        <div>
          <span className="sy-eyebrow">WORKSPACE OVERVIEW</span>
          <h1>Dashboard Overview</h1>
          <p>
            Welcome back! Here's what's happening in your workspace.
          </p>
        </div>

        <button className="sy-date-button">
          <CalendarDays size={17} />
          {currentMonth}
        </button>
      </div>

      {/* Quick Actions */}
      <div className="sy-quick-actions">
        <div>
          <h3>Quick Actions</h3>
          <p>Manage your workspace faster.</p>
        </div>

        <div className="sy-quick-buttons">
          <button onClick={() => navigate("/companies")}>
            <Building2 size={17} />
            Add Company
          </button>

          <button onClick={() => navigate("/projects")}>
            <FolderKanban size={17} />
            New Project
          </button>

          <button onClick={() => navigate("/employees")}>
            <Users size={17} />
            Add Employee
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="sy-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="sy-stat-card" key={stat.title}>
              <div className="sy-stat-top">
                <div className={`sy-stat-icon ${stat.color}`}>
                  <Icon size={21} />
                </div>

                <span className="sy-trend">
                  <TrendingUp size={14} />
                  {stat.change}
                </span>
              </div>

              <p>{stat.title}</p>
              <h2>{stat.value}</h2>

              <span className="sy-stat-note">{stat.note}</span>
            </div>
          );
        })}
      </div>

      {/* Dashboard Content */}
      <div className="sy-dashboard-grid">

        {/* Recent Activity */}
        <section className="sy-panel sy-activity">
          <div className="sy-panel-heading">
            <div>
              <h3>Recent Activity</h3>
              <p>Latest updates from your workspace</p>
            </div>
          </div>

          <div className="sy-activity-list">
            {activities.length === 0 && (
              <p style={{ padding: "12px 0" }}>No recent activity.</p>
            )}

            {activities.map((activity, index) => {
              const Icon = activity.icon;

              return (
                <div className="sy-activity-item" key={index}>
                  <div className="sy-activity-icon">
                    <Icon size={18} />
                  </div>

                  <div className="sy-activity-content">
                    <h4>{activity.title}</h4>
                    <p>{activity.description}</p>
                  </div>

                  <span className="sy-activity-time">
                    {timeAgo(activity.createdAt)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Tasks Overview Chart */}
        <section className="sy-panel sy-chart-panel">
          <div className="sy-panel-heading">
            <div>
              <h3>Tasks Overview</h3>
              <p>Tasks grouped by status</p>
            </div>

            <button
              className="sy-period-button"
              onClick={() => navigate("/tasks")}
            >
              View tasks
            </button>
          </div>

          <div className="sy-chart">
            {chartData.map((item) => (
              <div className="sy-chart-column" key={item.label}>
                <div className="sy-chart-bar-area">
                  <div
                    className="sy-chart-bar"
                    style={{ height: `${item.value}%` }}
                    title={`${item.count} task${item.count === 1 ? "" : "s"}`}
                  />
                </div>

                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Project Progress */}
        <section className="sy-panel sy-projects-panel">
          <div className="sy-panel-heading">
            <div>
              <h3>Project Progress</h3>
              <p>Track your ongoing projects</p>
            </div>

            <button
              className="sy-text-button"
              onClick={() => navigate("/projects")}
            >
              View all
            </button>
          </div>

          <div className="sy-project-list">
            {progressProjects.length === 0 && (
              <p style={{ padding: "12px 0" }}>No projects in progress.</p>
            )}

            {progressProjects.map((project, index) => (
              <div className="sy-project-item" key={project.id}>
                <div className="sy-project-info">
                  <div>
                    <h4>{project.name}</h4>
                    <p>{project.company?.name || "No company"}</p>
                  </div>

                  <strong>{project.progress}%</strong>
                </div>

                <div className="sy-progress-track">
                  <div
                    className={`sy-progress-fill ${
                      progressColors[index % progressColors.length]
                    }`}
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Upcoming Deadlines */}
        <section className="sy-panel sy-deadline-panel">
          <div className="sy-panel-heading">
            <div>
              <h3>Upcoming Deadlines</h3>
              <p>Keep track of important tasks</p>
            </div>

            <Clock3 size={20} />
          </div>

          {deadlines.length === 0 && (
            <p style={{ padding: "12px 0" }}>No upcoming deadlines.</p>
          )}

          {deadlines.map((task) => (
            <div className="sy-deadline-item" key={task.id}>
              <div>
                <h4>{task.title}</h4>
                <p>{task.project?.name || "No project"}</p>
              </div>

              <span>{formatDeadline(task.deadline)}</span>
            </div>
          ))}
        </section>

      </div>
    </div>
  );
}