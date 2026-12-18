import { Bell, Search, ChevronDown, UserCircle } from "lucide-react";

export default function Header() {
  return (
    <header className="header">
      <div className="header-welcome">
        <h3>Overview</h3>
        <p>Welcome back to SYNERVO</p>
      </div>

      <div className="header-actions">
        <div className="header-search">
          <Search size={18} />
          <input placeholder="Search anything..." />
          <span>Ctrl K</span>
        </div>

        <button className="header-notification" aria-label="Notifications">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="header-divider"></div>

        <button className="header-profile">
          <div className="profile-avatar">
            <UserCircle size={30} />
          </div>

          <div className="profile-info">
            <strong>Admin User</strong>
            <span>Super Administrator</span>
          </div>

          <ChevronDown size={17} />
        </button>
      </div>
    </header>
  );
}