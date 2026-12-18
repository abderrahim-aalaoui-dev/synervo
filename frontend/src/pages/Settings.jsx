import { useEffect, useState } from "react";
import {
  Building2,
  UserRound,
  ShieldCheck,
  Bell,
  Palette,
  Save,
  Eye,
  EyeOff,
  RotateCcw,
  CheckCircle2,
  Info,
} from "lucide-react";

const menuItems = [
  { id: "general", label: "General", icon: Building2 },
  { id: "profile", label: "My Profile", icon: UserRound },
  { id: "security", label: "Security", icon: ShieldCheck },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "appearance", label: "Appearance", icon: Palette },
];

const initialAppearance = {
  theme: "Light",
  density: "Comfortable",
};

function SettingsField({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder = "",
}) {
  return (
    <div className="settings-field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </div>
  );
}

export default function Settings() {
  const [activeTab, setActiveTab] = useState("general");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [general, setGeneral] = useState({
    companyName: "SYNERVO",
    email: "contact@synervo.com",
    phone: "+212 600 000 000",
    address: "Casablanca, Morocco",
    timezone: "Africa/Casablanca",
    language: "English",
  });

  const [profile, setProfile] = useState({
    fullName: "Admin User",
    email: "admin@synervo.com",
    phone: "+212 600 000 000",
    position: "System Administrator",
  });

  const [password, setPassword] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const [notifications, setNotifications] = useState({
    email: true,
    tasks: true,
    projects: true,
    employees: false,
    reports: true,
  });

  const [appearance, setAppearance] = useState(() => {
    try {
      const saved = localStorage.getItem("synervo-appearance");
      return saved
        ? { ...initialAppearance, ...JSON.parse(saved) }
        : initialAppearance;
    } catch {
      return initialAppearance;
    }
  });

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    try {
      localStorage.setItem("synervo-appearance", JSON.stringify(appearance));
    } catch {
      // Local storage may be unavailable.
    }

    const isDark =
      appearance.theme === "Dark" ||
      (appearance.theme === "System" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);

    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    document.documentElement.dataset.density =
      appearance.density.toLowerCase();
  }, [appearance]);

  const notify = (text) => setMessage(text);

  const updateGeneral = (event) => {
    const { name, value } = event.target;
    setGeneral((prev) => ({ ...prev, [name]: value }));
  };

  const updateProfile = (event) => {
    const { name, value } = event.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const updatePassword = (event) => {
    const { name, value } = event.target;
    setPassword((prev) => ({ ...prev, [name]: value }));
  };

  const toggleNotification = (key) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const savePassword = (event) => {
    event.preventDefault();

    if (!password.current || !password.newPassword || !password.confirm) {
      notify("Please complete all password fields.");
      return;
    }

    if (password.newPassword.length < 8) {
      notify("Your new password must contain at least 8 characters.");
      return;
    }

    if (password.newPassword !== password.confirm) {
      notify("The new passwords do not match.");
      return;
    }

    notify("Validation successful. Backend connection is required to update your password.");
    setPassword({ current: "", newPassword: "", confirm: "" });
  };

  const renderHeader = (title, description) => (
    <div className="settings-card-header">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  );

  const renderActions = (label = "Save Changes") => (
    <div className="settings-actions">
      <button type="submit" className="settings-save-btn">
        <Save size={16} />
        {label}
      </button>
    </div>
  );

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <span className="settings-eyebrow">WORKSPACE PREFERENCES</span>
          <h1>Settings</h1>
          <p>Manage your workspace, account and application preferences.</p>
        </div>
      </div>

      <div className="settings-container">
        <aside className="settings-sidebar">
          <h3 className="settings-menu-title">SETTINGS MENU</h3>

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={item.id}
                className={`settings-tab ${
                  activeTab === item.id ? "active" : ""
                }`}
                onClick={() => {
                  setActiveTab(item.id);
                  setMessage("");
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        <main className="settings-content">
          {message && (
            <div className="settings-message" role="status">
              <Info size={18} />
              <span>{message}</span>
            </div>
          )}

          {activeTab === "general" && (
            <section className="settings-card">
              {renderHeader(
                "General Settings",
                "Manage your company and workspace information."
              )}

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  notify("Company settings saved locally.");
                }}
              >
                <div className="settings-form">
                  <SettingsField
                    label="Company Name"
                    name="companyName"
                    value={general.companyName}
                    onChange={updateGeneral}
                  />
                  <SettingsField
                    label="Company Email"
                    name="email"
                    type="email"
                    value={general.email}
                    onChange={updateGeneral}
                  />
                  <SettingsField
                    label="Phone Number"
                    name="phone"
                    value={general.phone}
                    onChange={updateGeneral}
                  />
                  <SettingsField
                    label="Company Address"
                    name="address"
                    value={general.address}
                    onChange={updateGeneral}
                  />

                  <div className="settings-field">
                    <label htmlFor="timezone">Timezone</label>
                    <select
                      id="timezone"
                      name="timezone"
                      value={general.timezone}
                      onChange={updateGeneral}
                    >
                      <option value="Africa/Casablanca">Africa / Casablanca</option>
                      <option value="Europe/Paris">Europe / Paris</option>
                      <option value="Europe/London">Europe / London</option>
                      <option value="Asia/Dubai">Asia / Dubai</option>
                    </select>
                  </div>

                  <div className="settings-field">
                    <label htmlFor="language">Language</label>
                    <select
                      id="language"
                      name="language"
                      value={general.language}
                      onChange={updateGeneral}
                    >
                      <option>English</option>
                      <option>French</option>
                      <option>Arabic</option>
                    </select>
                  </div>
                </div>

                {renderActions()}
              </form>
            </section>
          )}

          {activeTab === "profile" && (
            <section className="settings-card">
              {renderHeader(
                "My Profile",
                "Manage your personal account information."
              )}

              <div className="settings-profile">
                <div className="settings-avatar">AU</div>
                <div className="settings-profile-info">
                  <h3>{profile.fullName}</h3>
                  <p>{profile.position}</p>
                  <span>Administrator account</span>
                </div>
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  notify("Profile information saved locally.");
                }}
              >
                <div className="settings-form">
                  <SettingsField
                    label="Full Name"
                    name="fullName"
                    value={profile.fullName}
                    onChange={updateProfile}
                  />
                  <SettingsField
                    label="Email Address"
                    name="email"
                    type="email"
                    value={profile.email}
                    onChange={updateProfile}
                  />
                  <SettingsField
                    label="Phone Number"
                    name="phone"
                    value={profile.phone}
                    onChange={updateProfile}
                  />
                  <SettingsField
                    label="Position"
                    name="position"
                    value={profile.position}
                    onChange={updateProfile}
                  />
                </div>

                {renderActions("Save Profile")}
              </form>
            </section>
          )}

          {activeTab === "security" && (
            <section className="settings-card">
              {renderHeader(
                "Security Settings",
                "Manage your password and protect your account."
              )}

              <div className="settings-security-info">
                <ShieldCheck size={21} />
                <div>
                  <strong>Keep your account secure</strong>
                  <p>
                    Choose a strong password with at least 8 characters.
                    Password changes require a connected backend.
                  </p>
                </div>
              </div>

              <form onSubmit={savePassword}>
                <div className="settings-form">
                  {[
                    { label: "Current Password", name: "current" },
                    { label: "New Password", name: "newPassword" },
                    { label: "Confirm New Password", name: "confirm" },
                  ].map((field) => (
                    <div className="settings-field" key={field.name}>
                      <label htmlFor={field.name}>{field.label}</label>
                      <div className="settings-password">
                        <input
                          id={field.name}
                          name={field.name}
                          type={showPassword ? "text" : "password"}
                          value={password[field.name]}
                          onChange={updatePassword}
                          placeholder={field.label}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label="Show or hide password"
                        >
                          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {renderActions("Update Password")}
              </form>
            </section>
          )}

          {activeTab === "notifications" && (
            <section className="settings-card">
              {renderHeader(
                "Notification Preferences",
                "Choose which updates you want to receive."
              )}

              <div className="settings-option-list">
                {[
                  ["email", "Email Notifications", "Receive important updates by email."],
                  ["tasks", "Task Updates", "Get notified when tasks are created or updated."],
                  ["projects", "Project Notifications", "Stay informed about project activity."],
                  ["employees", "Employee Activities", "Receive updates about employee activities."],
                  ["reports", "Reports and Analytics", "Receive reports and workspace summaries."],
                ].map(([key, title, description]) => (
                  <div className="settings-option" key={key}>
                    <div className="settings-option-info">
                      <h4>{title}</h4>
                      <p>{description}</p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={notifications[key]}
                      aria-label={title}
                      className={`settings-toggle ${
                        notifications[key] ? "active" : ""
                      }`}
                      onClick={() => toggleNotification(key)}
                    >
                      <span />
                    </button>
                  </div>
                ))}
              </div>

              <div className="settings-actions">
                <button
                  type="button"
                  className="settings-save-btn"
                  onClick={() => notify("Notification preferences saved locally.")}
                >
                  <Save size={16} />
                  Save Preferences
                </button>
              </div>
            </section>
          )}

          {activeTab === "appearance" && (
            <section className="settings-card">
              {renderHeader(
                "Appearance",
                "Customize the look and feel of your workspace."
              )}

              <div className="settings-appearance-section">
                <h3>Color Theme</h3>
                <p className="settings-helper">
                  Select the theme you prefer for your workspace.
                </p>

                <div className="settings-theme-options">
                  {["Light", "Dark", "System"].map((theme) => (
                    <button
                      type="button"
                      key={theme}
                      className={`settings-theme-option ${
                        appearance.theme === theme ? "active" : ""
                      }`}
                      onClick={() =>
                        setAppearance((prev) => ({ ...prev, theme }))
                      }
                    >
                      <div className={`settings-theme-preview ${theme.toLowerCase()}`}>
                        <div className="preview-top" />
                        <div className="preview-line" />
                        <div className="preview-line short" />
                      </div>
                      <span>{theme}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-option settings-density">
                <div className="settings-option-info">
                  <h4>Interface Density</h4>
                  <p>Adjust the spacing between interface elements.</p>
                </div>

                <select
                  value={appearance.density}
                  onChange={(event) =>
                    setAppearance((prev) => ({
                      ...prev,
                      density: event.target.value,
                    }))
                  }
                >
                  <option value="Comfortable">Comfortable</option>
                  <option value="Compact">Compact</option>
                </select>
              </div>

              <div className="settings-actions">
                <button
                  type="button"
                  className="settings-reset-btn"
                  onClick={() => setAppearance(initialAppearance)}
                >
                  <RotateCcw size={16} />
                  Reset
                </button>
                <button
                  type="button"
                  className="settings-save-btn"
                  onClick={() => notify("Appearance preferences saved.")}
                >
                  <Save size={16} />
                  Save Preferences
                </button>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}