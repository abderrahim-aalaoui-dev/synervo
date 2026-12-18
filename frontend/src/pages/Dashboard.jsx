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

import { useNavigate } from "react-router-dom";

const stats = [
  {
    title: "Total Companies",
    value: "24",
    change: "+12.5%",
    icon: Building2,
    color: "blue",
  },
  {
    title: "Active Projects",
    value: "86",
    change: "+8.2%",
    icon: FolderKanban,
    color: "purple",
  },
  {
    title: "Completed Tasks",
    value: "248",
    change: "+18.4%",
    icon: CheckCircle2,
    color: "green",
  },
  {
    title: "Team Members",
    value: "156",
    change: "+6.8%",
    icon: Users,
    color: "orange",
  },
];

const activities = [
  {
    title: "New company registered",
    description: "Tech Solutions joined SYNERVO",
    time: "10 minutes ago",
    icon: Building2,
  },
  {
    title: "Project completed",
    description: "Website Redesign was completed",
    time: "35 minutes ago",
    icon: CheckCircle2,
  },
  {
    title: "New team member",
    description: "Sarah joined the Development team",
    time: "2 hours ago",
    icon: Users,
  },
  {
    title: "Task assigned",
    description: "A new task was assigned to John",
    time: "4 hours ago",
    icon: CircleDot,
  },
];

const projects = [
  {
    name: "Website Redesign",
    team: "Design Team",
    progress: 85,
    color: "blue",
  },
  {
    name: "Mobile Application",
    team: "Development Team",
    progress: 65,
    color: "purple",
  },
  {
    name: "CRM Integration",
    team: "Engineering Team",
    progress: 45,
    color: "green",
  },
];

const chartData = [
  { day: "Mon", value: 45 },
  { day: "Tue", value: 70 },
  { day: "Wed", value: 55 },
  { day: "Thu", value: 90 },
  { day: "Fri", value: 65 },
  { day: "Sat", value: 80 },
  { day: "Sun", value: 58 },
];

export default function Dashboard() {
  const navigate = useNavigate();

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
          December 2026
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

              <span className="sy-stat-note">
                Compared to last month
              </span>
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

            <button className="sy-text-button">
              View all
            </button>
          </div>

          <div className="sy-activity-list">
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
                    {activity.time}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Workspace Activity Chart */}
        <section className="sy-panel sy-chart-panel">
          <div className="sy-panel-heading">
            <div>
              <h3>Workspace Activity</h3>
              <p>Activity overview this week</p>
            </div>

            <button className="sy-period-button">
              This week
            </button>
          </div>

          <div className="sy-chart">
            {chartData.map((item) => (
              <div className="sy-chart-column" key={item.day}>
                <div className="sy-chart-bar-area">
                  <div
                    className="sy-chart-bar"
                    style={{ height: `${item.value}%` }}
                    title={`${item.value}% activity`}
                  />
                </div>

                <span>{item.day}</span>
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
            {projects.map((project) => (
              <div className="sy-project-item" key={project.name}>
                <div className="sy-project-info">
                  <div>
                    <h4>{project.name}</h4>
                    <p>{project.team}</p>
                  </div>

                  <strong>{project.progress}%</strong>
                </div>

                <div className="sy-progress-track">
                  <div
                    className={`sy-progress-fill ${project.color}`}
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

          <div className="sy-deadline-item">
            <div>
              <h4>UI Design Review</h4>
              <p>Website Redesign</p>
            </div>

            <span>Dec 16</span>
          </div>

          <div className="sy-deadline-item">
            <div>
              <h4>API Integration</h4>
              <p>Mobile Application</p>
            </div>

            <span>Dec 18</span>
          </div>

          <div className="sy-deadline-item">
            <div>
              <h4>Final Testing</h4>
              <p>CRM Integration</p>
            </div>

            <span>Dec 21</span>
          </div>
        </section>

      </div>
    </div>
  );
}