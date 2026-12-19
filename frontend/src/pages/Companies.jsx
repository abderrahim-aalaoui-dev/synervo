import { API_BASE } from "../config";
import { useMemo, useState, useEffect } from "react";
import {
  Search,
  Plus,
  Building2,
  Users,
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
  Eye,
  X,
} from "lucide-react";

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_URL = `${API_BASE}/companies`;

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    industry: "",
  });

  // GET COMPANIES
  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: {
          Accept: "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load companies");
      }

      setCompanies(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  // STATISTICS
  const activeCount = companies.filter(
    (company) => company.status === "Active"
  ).length;

  const inactiveCount = companies.length - activeCount;

  // SEARCH AND FILTER
  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        company.name.toLowerCase().includes(searchValue) ||
        company.email.toLowerCase().includes(searchValue) ||
        company.industry.toLowerCase().includes(searchValue);

      const matchesFilter =
        filter === "All" || company.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [companies, search, filter]);

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingId(null);

    setForm({
      name: "",
      email: "",
      industry: "",
    });

    setShowForm(true);
  };

  // OPEN EDIT FORM
  const openEditForm = (company) => {
    setEditingId(company.id);

    setForm({
      name: company.name,
      email: company.email,
      industry: company.industry,
    });

    setShowForm(true);
  };

  // ADD OR UPDATE COMPANY (POST / PUT)
  const handleSubmit = async (e) => {
    e.preventDefault();

    const isEditing = editingId !== null;

    const companyData = {
      name: form.name.trim(),
      email: form.email.trim(),
      industry: form.industry.trim(),
      status: isEditing
        ? companies.find((company) => company.id === editingId)?.status || "Active"
        : "Active",
    };

    try {
      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(companyData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const validationErrors = data.errors
          ? Object.values(data.errors).flat().join("\n")
          : data.message;

        throw new Error(validationErrors || "Operation failed");
      }

      await fetchCompanies();

      setShowForm(false);
      setEditingId(null);

      window.alert(
        isEditing
          ? "Company updated successfully!"
          : "Company created successfully!"
      );
    } catch (err) {
      window.alert(err.message);
    }
  };

  // DELETE COMPANY (DELETE API)
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this company?")) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });

      if (!response.ok) throw new Error("Delete failed");

      setCompanies((prev) => prev.filter((company) => company.id !== id));
    } catch (err) {
      console.error(err);
      window.alert("Error while deleting the company.");
    }
  };

  // CLOSE FORM
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
  };

  return (
    <div className="companies-page">

      {/* PAGE HEADER */}
      <div className="companies-heading">
        <div>
          <span className="companies-eyebrow">
            WORKSPACE MANAGEMENT
          </span>

          <h1>Companies</h1>

          <p>
            Manage and monitor all companies registered on SYNERVO.
          </p>
        </div>

        <button
          type="button"
          className="add-company-btn"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Company
        </button>
      </div>

      {/* STATISTICS */}
      <div className="company-stats">

        <div className="company-stat-card">
          <div className="company-stat-icon blue">
            <Building2 size={21} />
          </div>

          <div>
            <p>Total Companies</p>
            <h2>{companies.length}</h2>
          </div>
        </div>

        <div className="company-stat-card">
          <div className="company-stat-icon green">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <p>Active Companies</p>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="company-stat-card">
          <div className="company-stat-icon orange">
            <XCircle size={21} />
          </div>

          <div>
            <p>Inactive Companies</p>
            <h2>{inactiveCount}</h2>
          </div>
        </div>

        <div className="company-stat-card">
          <div className="company-stat-icon purple">
            <Users size={21} />
          </div>

          <div>
            <p>Filtered Companies</p>
            <h2>{filteredCompanies.length}</h2>
          </div>
        </div>

      </div>

      {/* COMPANIES CONTENT */}
      <div className="companies-content">

        {/* TOOLBAR */}
        <div className="companies-toolbar">
          <div>
            <h3>All Companies</h3>
            <p>View and manage your company directory.</p>
          </div>

          <div className="companies-filters">

            <div className="companies-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search companies..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

          </div>
        </div>

        {/* TABLE */}
        <div
          className="companies-table-wrapper"
          style={{
            width: "100%",
            overflowX: "auto",
          }}
        >
          {loading && (
            <p style={{ padding: "20px" }}>
              Loading companies...
            </p>
          )}

          {error && (
            <p style={{ color: "red", padding: "20px" }}>
              Error: {error}
            </p>
          )}

          {!loading && !error && (
            <>
              <table
                className="companies-table"
                style={{
                  width: "100%",
                  minWidth: "950px",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr>
                    <th>COMPANY</th>
                    <th>EMAIL ADDRESS</th>
                    <th>INDUSTRY</th>
                    <th>STATUS</th>
                    <th style={{ minWidth: "250px" }}>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCompanies.map((company) => (
                    <tr key={company.id}>

                      <td>
                        <div className="company-name-cell">
                          <div className="company-icon">
                            <Building2 size={19} />
                          </div>

                          <strong>{company.name}</strong>
                        </div>
                      </td>

                      <td>{company.email}</td>

                      <td>{company.industry}</td>

                      <td>
                        <span
                          className={`company-status ${company.status.toLowerCase()}`}
                        >
                          <span className="status-dot"></span>
                          {company.status}
                        </span>
                      </td>

                      {/* ACTION BUTTONS */}
                      <td>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            flexWrap: "nowrap",
                            minWidth: "235px",
                          }}
                        >

                          {/* VIEW */}
                          <button
                            type="button"
                            title="View Company"
                            onClick={() => setSelectedCompany(company)}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "5px",
                              padding: "9px 10px",
                              background: "#eff6ff",
                              color: "#2563eb",
                              border: "1px solid #bfdbfe",
                              borderRadius: "7px",
                              cursor: "pointer",
                              whiteSpace: "nowrap",
                              fontSize: "13px",
                            }}
                          >
                            <Eye size={16} />
                            View
                          </button>

                          {/* EDIT */}
                          <button
                            type="button"
                            title="Edit Company"
                            onClick={() => openEditForm(company)}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "5px",
                              padding: "9px 10px",
                              background: "#f5f3ff",
                              color: "#7c3aed",
                              border: "1px solid #ddd6fe",
                              borderRadius: "7px",
                              cursor: "pointer",
                              whiteSpace: "nowrap",
                              fontSize: "13px",
                            }}
                          >
                            <Pencil size={16} />
                            Edit
                          </button>

                          {/* DELETE */}
                          <button
                            type="button"
                            title="Delete Company"
                            onClick={() => handleDelete(company.id)}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "5px",
                              padding: "9px 10px",
                              background: "#fef2f2",
                              color: "#dc2626",
                              border: "1px solid #fecaca",
                              borderRadius: "7px",
                              cursor: "pointer",
                              whiteSpace: "nowrap",
                              fontSize: "13px",
                            }}
                          >
                            <Trash2 size={16} />
                            Delete
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>

              {/* EMPTY STATE */}
              {filteredCompanies.length === 0 && (
                <div className="companies-empty">
                  <Building2 size={35} />
                  <h3>No companies found</h3>
                  <p>Try changing your search or filter.</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* FOOTER */}
        <div className="companies-footer">
          Showing {filteredCompanies.length} of {companies.length} companies
        </div>

      </div>

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div
          className="company-modal-overlay"
          onClick={closeForm}
        >
          <div
            className="company-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="company-modal-header">
              <div>
                <h2>
                  {editingId !== null
                    ? "Edit Company"
                    : "Add Company"}
                </h2>

                <p>Enter the company information below.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeForm}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>Company Name</label>

              <input
                type="text"
                required
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                  })
                }
                placeholder="Enter company name"
              />

              <label>Email Address</label>

              <input
                type="email"
                required
                value={form.email}
                onChange={(e) =>
                  setForm({
                    ...form,
                    email: e.target.value,
                  })
                }
                placeholder="company@example.com"
              />

              <label>Industry</label>

              <input
                type="text"
                required
                value={form.industry}
                onChange={(e) =>
                  setForm({
                    ...form,
                    industry: e.target.value,
                  })
                }
                placeholder="e.g. Technology"
              />

              <div className="company-modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-company-btn"
                >
                  {editingId !== null
                    ? "Save Changes"
                    : "Create Company"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* VIEW COMPANY MODAL */}
      {selectedCompany && (
        <div
          className="company-modal-overlay"
          onClick={() => setSelectedCompany(null)}
        >
          <div
            className="company-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="company-modal-header">
              <div>
                <h2>Company Details</h2>
                <p>Company information.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedCompany(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="company-details">
              <p>
                <strong>Name:</strong> {selectedCompany.name}
              </p>

              <p>
                <strong>Email:</strong> {selectedCompany.email}
              </p>

              <p>
                <strong>Industry:</strong> {selectedCompany.industry}
              </p>

              <p>
                <strong>Status:</strong> {selectedCompany.status}
              </p>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}