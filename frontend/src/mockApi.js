// Simulated REST API for the online demo (no backend needed).
// It mimics the Laravel endpoints (companies, projects, tasks, employees)
// and stores the data in the visitor's browser (localStorage).

const STORAGE_KEY = "synervo-demo-db-v1";

const RESOURCES = {
  companies: {
    fields: ["name", "email", "industry", "status"],
    defaults: { status: "Active" },
    rules: {
      name: { required: true },
      email: { required: true, email: true, unique: true },
      industry: { required: true },
      status: { in: ["Active", "Inactive"] },
    },
  },
  projects: {
    fields: [
      "name", "company_id", "manager", "start_date",
      "deadline", "priority", "status", "progress",
    ],
    defaults: { priority: "Medium", status: "In Progress", progress: 0 },
    rules: {
      name: { required: true },
      company_id: { required: true, exists: "companies" },
      manager: { required: true },
      start_date: { required: true, date: true },
      deadline: { required: true, date: true, afterOrEqual: "start_date" },
      priority: { required: true, in: ["Low", "Medium", "High"] },
      status: { required: true, in: ["In Progress", "Completed", "On Hold"] },
      progress: { required: true, integer: true, min: 0, max: 100 },
    },
  },
  tasks: {
    fields: ["title", "project_id", "assigned_to", "priority", "status", "deadline"],
    defaults: { priority: "Medium", status: "To Do", deadline: null },
    rules: {
      title: { required: true },
      project_id: { required: true, exists: "projects" },
      assigned_to: { required: true },
      priority: { required: true, in: ["Low", "Medium", "High"] },
      status: { required: true, in: ["To Do", "In Progress", "Completed"] },
      deadline: { date: true },
    },
  },
  employees: {
    fields: [
      "name", "email", "phone", "department",
      "position", "role", "status", "join_date",
    ],
    defaults: { phone: null, role: "Employee", status: "Active" },
    rules: {
      name: { required: true },
      email: { required: true, email: true, unique: true },
      department: {
        required: true,
        in: ["Development", "Design", "Marketing", "Human Resources"],
      },
      position: { required: true },
      role: { required: true, in: ["Employee", "Manager", "Admin"] },
      status: { required: true, in: ["Active", "Inactive"] },
      join_date: { required: true, date: true },
    },
  },
};

const NUMERIC_FIELDS = ["company_id", "project_id", "progress"];

/* ------------------------------ seed data ------------------------------ */

function buildSeed() {
  const base = Date.now();
  let step = 40;
  const stamp = () => new Date(base - 60000 * 7 * step--).toISOString();

  const companyRows = [
    ["Tech Solutions", "contact@techsolutions.ma", "Technology", "Active"],
    ["Digital Agency", "hello@digitalagency.ma", "Marketing", "Active"],
    ["Smart Business", "info@smartbusiness.ma", "Consulting", "Active"],
    ["Atlas Logistics", "contact@atlaslogistics.ma", "Logistics", "Active"],
    ["Morocco Retail", "support@moroccoretail.ma", "E-commerce", "Inactive"],
    ["Green Energy", "contact@greenenergy.ma", "Energy", "Active"],
  ];

  const companies = companyRows.map(([name, email, industry, status], i) => {
    const t = stamp();
    return { id: i + 1, name, email, industry, status, created_at: t, updated_at: t };
  });
  const companyId = (name) => companies.find((c) => c.name === name).id;

  const projectRows = [
    ["Website Redesign", "Tech Solutions", "Ahmed", "2026-11-01", "2027-01-15", "High", "In Progress", 70],
    ["Mobile Application", "Digital Agency", "Sara", "2026-10-15", "2027-02-20", "Medium", "In Progress", 45],
    ["CRM System", "Smart Business", "Youssef", "2026-09-01", "2026-12-01", "High", "Completed", 100],
    ["E-commerce Platform", "Tech Solutions", "Mariam", "2026-12-01", "2027-03-15", "Low", "On Hold", 25],
    ["Fleet Tracking", "Atlas Logistics", "Omar", "2026-11-10", "2027-02-28", "Medium", "In Progress", 55],
    ["Solar Dashboard", "Green Energy", "Salma", "2026-12-05", "2027-04-10", "High", "In Progress", 30],
  ];

  const projects = projectRows.map(
    ([name, company, manager, start_date, deadline, priority, status, progress], i) => {
      const t = stamp();
      return {
        id: i + 1, name, company_id: companyId(company), manager,
        start_date, deadline, priority, status, progress,
        created_at: t, updated_at: t,
      };
    }
  );
  const projectId = (name) => projects.find((p) => p.name === name).id;

  const taskRows = [
    ["Create homepage design", "Website Redesign", "Ahmed", "High", "In Progress", "2026-12-28"],
    ["Responsive mobile layout", "Website Redesign", "Nadia", "Medium", "To Do", "2027-01-05"],
    ["Develop authentication system", "Mobile Application", "Sara", "High", "To Do", "2026-12-30"],
    ["Push notifications", "Mobile Application", "Karim", "Low", "To Do", "2027-01-25"],
    ["Database structure", "CRM System", "Youssef", "Medium", "Completed", "2026-11-20"],
    ["Customer import tool", "CRM System", "Youssef", "Medium", "Completed", "2026-11-28"],
    ["Payment integration", "E-commerce Platform", "Omar", "Medium", "In Progress", "2027-01-10"],
    ["GPS tracking module", "Fleet Tracking", "Omar", "High", "In Progress", "2027-01-18"],
    ["Energy charts", "Solar Dashboard", "Salma", "High", "In Progress", "2027-01-30"],
    ["Write API documentation", "Solar Dashboard", "Hamza", "Low", "To Do", null],
  ];

  const tasks = taskRows.map(
    ([title, project, assigned_to, priority, status, deadline], i) => {
      const t = stamp();
      return {
        id: i + 1, title, project_id: projectId(project), assigned_to,
        priority, status, deadline, created_at: t, updated_at: t,
      };
    }
  );

  const employeeRows = [
    ["Ahmed Benali", "ahmed@techsolutions.com", "+212 600 123 456", "Development", "Frontend Developer", "Employee", "Active", "2025-03-12"],
    ["Sara Amrani", "sara@digitalagency.com", "+212 611 234 567", "Design", "UI/UX Designer", "Manager", "Active", "2024-09-20"],
    ["Youssef Karim", "youssef@smartbusiness.com", "+212 622 345 678", "Marketing", "Marketing Specialist", "Employee", "Inactive", "2025-01-15"],
    ["Salma Idrissi", "salma@techsolutions.com", "+212 633 456 789", "Development", "Backend Developer", "Employee", "Active", "2025-06-02"],
    ["Omar Tazi", "omar@digitalagency.com", "+212 644 567 890", "Human Resources", "HR Manager", "Manager", "Active", "2024-11-08"],
  ];

  const employees = employeeRows.map(
    ([name, email, phone, department, position, role, status, join_date], i) => {
      const t = stamp();
      return {
        id: i + 1, name, email, phone, department, position,
        role, status, join_date, created_at: t, updated_at: t,
      };
    }
  );

  return { companies, projects, tasks, employees };
}

/* ------------------------------- storage ------------------------------- */

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // storage unavailable: fall back to a fresh seed
  }
  return buildSeed();
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // storage unavailable: data lives only for this page view
  }
}

/* ----------------------------- validation ------------------------------ */

const label = (field) => field.replace(/_/g, " ");
const isEmpty = (v) => v === undefined || v === null || v === "";

function validate(table, data, db, currentId) {
  const errors = {};
  const add = (field, message) => {
    (errors[field] = errors[field] || []).push(message);
  };

  for (const [field, rule] of Object.entries(RESOURCES[table].rules)) {
    const value = data[field];

    if (isEmpty(value)) {
      if (rule.required) add(field, `The ${label(field)} field is required.`);
      continue;
    }

    if (rule.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) {
      add(field, `The ${label(field)} field must be a valid email address.`);
    }

    if (rule.unique) {
      const taken = db[table].some(
        (row) =>
          String(row[field]).toLowerCase() === String(value).toLowerCase() &&
          row.id !== currentId
      );
      if (taken) add(field, `The ${label(field)} has already been taken.`);
    }

    if (rule.in && !rule.in.includes(value)) {
      add(field, `The selected ${label(field)} is invalid.`);
    }

    if (rule.date && Number.isNaN(Date.parse(value))) {
      add(field, `The ${label(field)} field must be a valid date.`);
    }

    if (rule.afterOrEqual && !isEmpty(data[rule.afterOrEqual]) && value < data[rule.afterOrEqual]) {
      add(
        field,
        `The ${label(field)} field must be a date after or equal to ${label(rule.afterOrEqual)}.`
      );
    }

    if (rule.integer) {
      const n = Number(value);
      if (!Number.isInteger(n)) {
        add(field, `The ${label(field)} field must be an integer.`);
      } else if (n < rule.min || n > rule.max) {
        add(field, `The ${label(field)} field must be between ${rule.min} and ${rule.max}.`);
      }
    }

    if (rule.exists && !db[rule.exists].some((row) => row.id === Number(value))) {
      add(field, `The selected ${label(field)} is invalid.`);
    }
  }

  return errors;
}

/* ------------------------------ serializers ---------------------------- */

const brief = (rows, id) => {
  const row = rows.find((r) => r.id === id);
  return row ? { id: row.id, name: row.name } : null;
};

function present(table, db, row) {
  if (table === "projects") {
    return { ...row, company: brief(db.companies, row.company_id) };
  }
  if (table === "tasks") {
    return { ...row, project: brief(db.projects, row.project_id) };
  }
  return row;
}

function cleanup(db) {
  db.projects = db.projects.filter((p) =>
    db.companies.some((c) => c.id === p.company_id)
  );
  db.tasks = db.tasks.filter((t) =>
    db.projects.some((p) => p.id === t.project_id)
  );
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const pickFields = (table, body) => {
  const out = {};
  for (const field of RESOURCES[table].fields) {
    if (body[field] !== undefined) {
      out[field] =
        NUMERIC_FIELDS.includes(field) && !isEmpty(body[field])
          ? Number(body[field])
          : body[field];
    }
  }
  return out;
};

/* -------------------------------- router ------------------------------- */

function handle(method, path, body) {
  const [, table, idPart] = path.split("?")[0].split("/");

  if (!RESOURCES[table]) return json({ message: "Not found." }, 404);

  const db = loadDb();
  const rows = db[table];
  const id = idPart === undefined ? null : Number(idPart);

  if (id === null) {
    if (method === "GET") {
      const sorted = [...rows].sort(
        (a, b) =>
          new Date(b.created_at) - new Date(a.created_at) || b.id - a.id
      );
      return json(sorted.map((row) => present(table, db, row)));
    }

    if (method === "POST") {
      const data = { ...RESOURCES[table].defaults, ...pickFields(table, body) };
      const errors = validate(table, data, db, null);

      if (Object.keys(errors).length) {
        return json({ message: "The given data was invalid.", errors }, 422);
      }

      const stamp = new Date().toISOString();
      const row = {
        id: rows.reduce((max, r) => Math.max(max, r.id), 0) + 1,
        ...data,
        created_at: stamp,
        updated_at: stamp,
      };

      rows.push(row);
      saveDb(db);
      return json(present(table, db, row), 201);
    }
  } else {
    const row = rows.find((r) => r.id === id);

    if (!row) {
      return json({ message: `No query results for model [${table}] ${idPart}` }, 404);
    }

    if (method === "GET") return json(present(table, db, row));

    if (method === "PUT" || method === "PATCH") {
      const data = { ...row, ...pickFields(table, body) };
      const errors = validate(table, data, db, id);

      if (Object.keys(errors).length) {
        return json({ message: "The given data was invalid.", errors }, 422);
      }

      Object.assign(row, data, { updated_at: new Date().toISOString() });
      saveDb(db);
      return json(present(table, db, row));
    }

    if (method === "DELETE") {
      db[table] = rows.filter((r) => r.id !== id);
      cleanup(db);
      saveDb(db);
      return new Response(null, { status: 204 });
    }
  }

  return json({ message: "Method not allowed." }, 405);
}

/* ------------------------------- installer ----------------------------- */

export function installMockApi(apiBase) {
  const realFetch = window.fetch.bind(window);

  window.fetch = async (input, init = {}) => {
    const url = typeof input === "string" ? input : input.url;

    if (!url.startsWith(apiBase)) {
      return realFetch(input, init);
    }

    const method = (init.method || "GET").toUpperCase();
    let body = {};

    try {
      body = init.body ? JSON.parse(init.body) : {};
    } catch {
      body = {};
    }

    await new Promise((resolve) => setTimeout(resolve, 120));

    return handle(method, url.slice(apiBase.length), body);
  };
}