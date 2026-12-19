import { API_BASE } from "../config";
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  Pencil,
  Trash2,
  Eye,
  X,
  Mail,
  Phone,
  Building2,
  CalendarDays,
  Briefcase,
} from "lucide-react";

const API_URL = `${API_BASE}/employees`;

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  department: "Development",
  position: "",
  role: "Employee",
  status: "Active",
  join_date: "",
};

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [modal, setModal] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // GET EMPLOYEES
  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: { Accept: "application/json" },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load employees");
      }

      setEmployees(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        employee.name.toLowerCase().includes(searchText) ||
        employee.email.toLowerCase().includes(searchText) ||
        employee.position.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || employee.status === statusFilter;

      const matchesDepartment =
        departmentFilter === "All" ||
        employee.department === departmentFilter;

      return matchesSearch && matchesStatus && matchesDepartment;
    });
  }, [employees, search, statusFilter, departmentFilter]);

  const activeCount = employees.filter(
    (employee) => employee.status === "Active"
  ).length;

  const inactiveCount = employees.filter(
    (employee) => employee.status === "Inactive"
  ).length;

  const openAddModal = () => {
    setForm(emptyForm);
    setSelectedEmployee(null);
    setModal("add");
  };

  const openEditModal = (employee) => {
    setForm({
      name: employee.name,
      email: employee.email,
      phone: employee.phone || "",
      department: employee.department,
      position: employee.position,
      role: employee.role,
      status: employee.status,
      join_date: employee.join_date || "",
    });
    setSelectedEmployee(employee);
    setModal("edit");
  };

  const openViewModal = (employee) => {
    setSelectedEmployee(employee);
    setModal("view");
  };

  const closeModal = () => {
    setModal(null);
    setSelectedEmployee(null);
    setForm(emptyForm);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ADD OR UPDATE EMPLOYEE (POST / PUT)
  const handleSubmit = async (event) => {
    event.preventDefault();

    const isEditing = modal === "edit" && selectedEmployee;

    try {
      const response = await fetch(
        isEditing ? `${API_URL}/${selectedEmployee.id}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            ...form,
            name: form.name.trim(),
            email: form.email.trim(),
            position: form.position.trim(),
            phone: form.phone.trim() || null,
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

      await fetchEmployees();
      closeModal();
    } catch (err) {
      window.alert(err.message);
    }
  };

  // DELETE EMPLOYEE (DELETE API)
  const handleDelete = async (employee) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${employee.name}?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${employee.id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });

      if (!response.ok) throw new Error("Delete failed");

      setEmployees((previous) =>
        previous.filter((item) => item.id !== employee.id)
      );
    } catch (err) {
      console.error(err);
      window.alert("Error while deleting the employee.");
    }
  };

  return (
    <div className="employees-page">
      <div className="employees-heading">
        <div>
          <h1>Employees</h1>
          <p>Manage your team members and employee information.</p>
        </div>

        <button className="employees-add-btn" onClick={openAddModal}>
          <Plus size={18} />
          Add Employee
        </button>
      </div>

      <div className="employees-stats">
        <div className="employee-stat-card">
          <div className="employee-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <span>Total Employees</span>
            <h2>{employees.length}</h2>
          </div>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon green">
            <UserCheck size={22} />
          </div>
          <div>
            <span>Active Employees</span>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon orange">
            <UserX size={22} />
          </div>
          <div>
            <span>Inactive Employees</span>
            <h2>{inactiveCount}</h2>
          </div>
        </div>
      </div>

      <div className="employees-toolbar">
        <div className="employees-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search employees..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <select
          value={departmentFilter}
          onChange={(event) => setDepartmentFilter(event.target.value)}
        >
          <option value="All">All Departments</option>
          <option value="Development">Development</option>
          <option value="Design">Design</option>
          <option value="Marketing">Marketing</option>
          <option value="Human Resources">Human Resources</option>
        </select>
      </div>

      <div className="employees-table-card">
        <div className="employees-table-heading">
          <div>
            <h3>Team Members</h3>
            <p>{filteredEmployees.length} employees found</p>
          </div>
        </div>

        <div className="employees-table-wrapper">
          {loading && (
            <p style={{ padding: "20px" }}>Loading employees...</p>
          )}

          {error && (
            <p style={{ color: "red", padding: "20px" }}>
              Error: {error}
            </p>
          )}

          {!loading && !error && (
            <table className="employees-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Position</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Join Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      <div className="employee-info">
                        <div className="employee-avatar">
                          {employee.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>{employee.name}</strong>
                          <span>{employee.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{employee.department}</td>
                    <td>{employee.position}</td>
                    <td>
                      <span className="employee-role">{employee.role}</span>
                    </td>
                    <td>
                      <span
                        className={`employee-status ${
                          employee.status === "Active" ? "active" : "inactive"
                        }`}
                      >
                        {employee.status}
                      </span>
                    </td>
                    <td>{employee.join_date || "—"}</td>

                    <td>
                      <div className="employee-actions">
                        <button
                          className="employee-action view"
                          title="View"
                          onClick={() => openViewModal(employee)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          className="employee-action edit"
                          title="Edit"
                          onClick={() => openEditModal(employee)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="employee-action delete"
                          title="Delete"
                          onClick={() => handleDelete(employee)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredEmployees.length === 0 && (
                  <tr>
                    <td colSpan="7">
                      <div className="employees-empty">
                        <Users size={35} />
                        <strong>No employees found</strong>
                        <span>Try changing your search or filters.</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {(modal === "add" || modal === "edit") && (
        <div className="employees-modal-overlay" onClick={closeModal}>
          <div
            className="employees-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="employees-modal-header">
              <div>
                <h2>{modal === "add" ? "Add New Employee" : "Edit Employee"}</h2>
                <p>
                  {modal === "add"
                    ? "Enter the employee information below."
                    : "Update the employee information."}
                </p>
              </div>

              <button
                type="button"
                className="employees-close-btn"
                onClick={closeModal}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="employees-form-grid">
                <div className="employees-form-group">
                  <label>Full Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="employees-form-group">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="employee@example.com"
                    required
                  />
                </div>

                <div className="employees-form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+212 6XX XXX XXX"
                  />
                </div>

                <div className="employees-form-group">
                  <label>Department *</label>
                  <select
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    required
                  >
                    <option value="Development">Development</option>
                    <option value="Design">Design</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Human Resources">Human Resources</option>
                  </select>
                </div>

                <div className="employees-form-group">
                  <label>Position *</label>
                  <input
                    name="position"
                    value={form.position}
                    onChange={handleChange}
                    placeholder="e.g. Frontend Developer"
                    required
                  />
                </div>

                <div className="employees-form-group">
                  <label>Role</label>
                  <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                  >
                    <option value="Employee">Employee</option>
                    <option value="Manager">Manager</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>

                <div className="employees-form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="employees-form-group">
                  <label>Join Date *</label>
                  <input
                    type="date"
                    name="join_date"
                    value={form.join_date}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="employees-modal-footer">
                <button
                  type="button"
                  className="employees-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button type="submit" className="employees-save-btn">
                  {modal === "add" ? "Add Employee" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modal === "view" && selectedEmployee && (
        <div className="employees-modal-overlay" onClick={closeModal}>
          <div
            className="employees-modal employees-view-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="employees-modal-header">
              <div>
                <h2>Employee Details</h2>
                <p>Complete employee information.</p>
              </div>

              <button className="employees-close-btn" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <div className="employee-profile">
              <div className="employee-profile-avatar">
                {selectedEmployee.name.charAt(0).toUpperCase()}
              </div>
              <h3>{selectedEmployee.name}</h3>
              <p>{selectedEmployee.position}</p>
              <span
                className={`employee-status ${
                  selectedEmployee.status === "Active" ? "active" : "inactive"
                }`}
              >
                {selectedEmployee.status}
              </span>
            </div>

            <div className="employee-details-grid">
              <div>
                <Mail size={18} />
                <span>Email</span>
                <strong>{selectedEmployee.email}</strong>
              </div>

              <div>
                <Phone size={18} />
                <span>Phone</span>
                <strong>{selectedEmployee.phone || "Not provided"}</strong>
              </div>

              <div>
                <Building2 size={18} />
                <span>Department</span>
                <strong>{selectedEmployee.department}</strong>
              </div>

              <div>
                <Briefcase size={18} />
                <span>Role</span>
                <strong>{selectedEmployee.role}</strong>
              </div>

              <div>
                <CalendarDays size={18} />
                <span>Join Date</span>
                <strong>{selectedEmployee.join_date || "Not provided"}</strong>
              </div>
            </div>

            <div className="employees-modal-footer">
              <button className="employees-cancel-btn" onClick={closeModal}>
                Close
              </button>
              <button
                className="employees-save-btn"
                onClick={() => openEditModal(selectedEmployee)}
              >
                <Pencil size={16} />
                Edit Employee
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}