import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Building2,
  CheckCircle2,
  LayoutDashboard,
  Pencil,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  XCircle
} from 'lucide-react'
import './App.css'

const API_BASE = 'http://localhost:4000/api'
const userTableColumns = [
  'UserId',
  'Name',
  'EmployeeId',
  'Email',
  'Department',
  'Region',
  'UserType',
  'RequestedGroup',
  'Duration',
  'ManagerApproval',
  'ManagerEmail',
  'Status',
  'CreatedDate',
  'ModifiedDate'
]

const blankUserForm = {
  Name: '',
  EmployeeId: '',
  Email: '',
  Department: '',
  Region: '',
  UserType: '',
  Group: '',
  Duration: '',
  ManagerApproval: '',
  ManagerEmail: ''
}

const defaultGroups = [
  { GroupId: 'GRP-001', GroupName: 'BR_Admin', Description: 'Full administrative access for BroadRiver portal operations.' },
  { GroupId: 'GRP-002', GroupName: 'BR_Finance_ReadOnly', Description: 'Read-only access to finance records and reporting.' },
  { GroupId: 'GRP-003', GroupName: 'BR_Finance_Editor', Description: 'Editor access for finance workflows and records.' },
  { GroupId: 'GRP-004', GroupName: 'BR_HR_ReadOnly', Description: 'Read-only access to HR reference data.' },
  { GroupId: 'GRP-005', GroupName: 'BR_HR_Manager', Description: 'Manager access to HR provisioning workflows.' },
  { GroupId: 'GRP-006', GroupName: 'BR_IT_Support', Description: 'IT support access for account maintenance.' },
  { GroupId: 'GRP-007', GroupName: 'BR_Operations_User', Description: 'Standard operations application access.' },
  { GroupId: 'GRP-008', GroupName: 'BR_Operations_Manager', Description: 'Manager access for operations oversight.' },
  { GroupId: 'GRP-009', GroupName: 'BR_Audit_ReadOnly', Description: 'Read-only access for audit reviews.' },
  { GroupId: 'GRP-010', GroupName: 'BR_Compliance_Analyst', Description: 'Compliance analyst access for monitoring tasks.' },
  { GroupId: 'GRP-011', GroupName: 'AP_APPROVER', Description: 'Accounts payable approval access for invoice and payment workflows.' }
]

const defaultDepartments = [
  'Accounting',
  'Audit',
  'Compliance',
  'Finance',
  'Human Resources',
  'Information Technology',
  'Legal',
  'Operations',
  'Procurement',
  'Sales',
  'Security'
]

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  })
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.message || 'Request failed.')
  }
  return data
}

function App() {
  const [page, setPage] = useState('dashboard')
  const [toast, setToast] = useState(null)
  const [groups, setGroups] = useState(defaultGroups)
  const [departments, setDepartments] = useState(defaultDepartments)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    window.setTimeout(() => setToast(null), 4500)
  }, [])

  useEffect(() => {
    apiRequest('/groups')
      .then((items) => setGroups(items.length ? items : defaultGroups))
      .catch((error) => showToast(error.message, 'error'))
  }, [showToast])

  useEffect(() => {
    apiRequest('/departments')
      .then((items) => setDepartments(items.length ? items : defaultDepartments))
      .catch(() => setDepartments(defaultDepartments))
  }, [])

  const navItems = [
    { id: 'nav-dashboard', page: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'nav-admin', page: 'admin', label: 'Admin', icon: ShieldCheck },
    { id: 'nav-list-users', page: 'users', label: 'List Users', icon: Users },
    { id: 'nav-list-groups', page: 'groups', label: 'List Groups', icon: Building2 },
    { id: 'nav-create-user', page: 'create', label: 'Create User', icon: UserPlus },
    { id: 'nav-modify-user', page: 'modify', label: 'Modify User', icon: Pencil },
    { id: 'nav-delete-user', page: 'delete', label: 'Delete User', icon: Trash2 }
  ]

  const pageTitle = navItems.find((item) => item.page === page)?.label || 'Dashboard'

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="BroadRiver navigation">
        <div className="brand">
          <div className="brand-mark">BR</div>
          <div>
            <strong>BroadRiver</strong>
            <span>Admin Portal</span>
          </div>
        </div>
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                id={item.id}
                className={page === item.page ? 'nav-item active' : 'nav-item'}
                onClick={() => setPage(item.page)}
                type="button"
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>BroadRiver Admin Portal</h1>
            <p>{pageTitle}</p>
          </div>
          <div className="system-status" id="system-status">
            <span className="status-dot" />
            Disconnected Excel Mode
          </div>
        </header>

        <section className="content-region">
          {page === 'dashboard' && <Dashboard setPage={setPage} showToast={showToast} />}
          {page === 'admin' && <Admin setPage={setPage} />}
          {page === 'users' && <UsersPage groups={groups} departments={departments} showToast={showToast} />}
          {page === 'groups' && <GroupsPage showToast={showToast} />}
          {page === 'create' && <CreateUser groups={groups} departments={departments} showToast={showToast} />}
          {page === 'modify' && <ModifyUser groups={groups} departments={departments} showToast={showToast} />}
          {page === 'delete' && <DeleteUser showToast={showToast} />}
        </section>
      </main>

      {toast && (
        <div id="toast-message" className={`toast ${toast.type}`}>
          {toast.type === 'success' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  )
}

function Dashboard({ setPage, showToast }) {
  const [dashboard, setDashboard] = useState(null)

  useEffect(() => {
    apiRequest('/dashboard')
      .then(setDashboard)
      .catch((error) => showToast(error.message, 'error'))
  }, [showToast])

  if (!dashboard) {
    return <div className="loading">Loading dashboard...</div>
  }

  const cards = [
    { label: 'Total Users', value: dashboard.totalUsers, id: 'card-total-users' },
    { label: 'Total Groups', value: dashboard.totalGroups, id: 'card-total-groups' },
    { label: 'Users Created Today', value: dashboard.usersCreatedToday, id: 'card-users-created-today' }
  ]

  return (
    <div className="page-grid">
      <div className="metric-grid">
        {cards.map((card) => (
          <article className="metric-card" id={card.id} key={card.id}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </article>
        ))}
      </div>

      <section className="panel">
        <div className="section-heading">
          <h2>Quick Actions</h2>
          <span>Provisioning operations</span>
        </div>
        <div className="quick-actions">
          <button id="quick-list-users" onClick={() => setPage('users')} type="button">List Users</button>
          <button id="quick-list-groups" onClick={() => setPage('groups')} type="button">List Groups</button>
          <button id="quick-create-user" onClick={() => setPage('create')} type="button">Create User</button>
          <button id="quick-modify-user" onClick={() => setPage('modify')} type="button">Modify User</button>
          <button id="quick-delete-user" onClick={() => setPage('delete')} type="button">Delete User</button>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>Recent Activity Logs</h2>
          <span>Excel-backed audit trail</span>
        </div>
        <div className="activity-list" id="recent-activity-logs">
          {dashboard.recentLogs.map((log) => (
            <div className="activity-row" key={log.LogId}>
              <Activity size={18} />
              <div>
                <strong>{log.Message}</strong>
                <span>{log.Action} - {formatDateTime(log.Timestamp)} - {log.Status}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function Admin({ setPage }) {
  const options = [
    { id: 'admin-list-users', title: 'List Users', page: 'users', detail: 'Search and filter provisioned accounts.' },
    { id: 'admin-list-groups', title: 'List Groups', page: 'groups', detail: 'Review standard BroadRiver access groups.' },
    { id: 'admin-create-user', title: 'Create User', page: 'create', detail: 'Provision a new Active user record.' },
    { id: 'admin-modify-user', title: 'Modify User', page: 'modify', detail: 'Update user profile, group, manager, or status.' },
    { id: 'admin-delete-user', title: 'Delete User', page: 'delete', detail: 'Mark an account as Deleted.' }
  ]

  return (
    <div className="admin-grid">
      {options.map((option) => (
        <button className="admin-option" id={option.id} key={option.id} onClick={() => setPage(option.page)} type="button">
          <strong>{option.title}</strong>
          <span>{option.detail}</span>
        </button>
      ))}
    </div>
  )
}

function UsersPage({ groups, departments, showToast }) {
  const [users, setUsers] = useState([])
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('')
  const [department, setDepartment] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    apiRequest('/users')
      .then(setUsers)
      .catch((error) => showToast(error.message, 'error'))
  }, [showToast])

  const filteredUsers = useMemo(() => {
    const text = query.trim().toLowerCase()
    return users.filter((user) => {
      const matchesText = !text || String(user.Name).toLowerCase().includes(text) || String(user.Email).toLowerCase().includes(text) || String(user.EmployeeId).toLowerCase().includes(text)
      const matchesGroup = !group || user.Group === group
      const matchesDepartment = !department || user.Department === department
      const matchesStatus = !status || user.Status === status
      return matchesText && matchesGroup && matchesDepartment && matchesStatus
    })
  }, [users, query, group, department, status])

  return (
    <section className="panel">
      <div className="section-heading">
        <h2>List Users</h2>
        <span>{filteredUsers.length} records visible</span>
      </div>
      <div className="filters">
        <label className="search-field">
          <Search size={17} />
          <input id="input-user-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, email, or employee ID" />
        </label>
        <select id="filter-group" value={group} onChange={(event) => setGroup(event.target.value)}>
          <option value="">All groups</option>
          {groups.map((item) => <option key={item.GroupId} value={item.GroupName}>{item.GroupName}</option>)}
        </select>
        <select id="filter-department" value={department} onChange={(event) => setDepartment(event.target.value)}>
          <option value="">All departments</option>
          {departments.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select id="filter-status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Deleted">Deleted</option>
        </select>
      </div>
      <DataTable id="users-table" columns={userTableColumns} rows={filteredUsers} />
    </section>
  )
}

function GroupsPage({ showToast }) {
  const [groups, setGroups] = useState(defaultGroups)

  useEffect(() => {
    apiRequest('/groups')
      .then((items) => setGroups(items.length ? items : defaultGroups))
      .catch((error) => showToast(error.message, 'error'))
  }, [showToast])

  return (
    <section className="panel">
      <div className="section-heading">
        <h2>List Groups</h2>
        <span>{groups.length} standard groups</span>
      </div>
      <DataTable id="groups-table" columns={['GroupId', 'GroupName', 'Description']} rows={groups} />
    </section>
  )
}

function CreateUser({ groups, departments, showToast }) {
  const [form, setForm] = useState(blankUserForm)

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      await apiRequest('/users', { method: 'POST', body: JSON.stringify(form) })
      setForm(blankUserForm)
      showToast('User created successfully and saved to BroadRiver Excel storage.')
    } catch (error) {
      showToast(error.message, 'error')
    }
  }

  return (
    <UserForm
      title="Create User"
      form={form}
      groups={groups}
      departments={departments}
      submitId="btn-create-user"
      submitLabel="Create User"
      onChange={updateField}
      onSubmit={handleSubmit}
    />
  )
}

function ModifyUser({ groups, departments, showToast }) {
  const [email, setEmail] = useState('')
  const [form, setForm] = useState(null)
  const [users, setUsers] = useState([])

  useEffect(() => {
    apiRequest('/users')
      .then(setUsers)
      .catch((error) => showToast(error.message, 'error'))
  }, [showToast])

  function findUser() {
    const match = users.find((user) => user.Email.toLowerCase() === email.trim().toLowerCase())
    if (!match) {
      showToast('User not found.', 'error')
      setForm(null)
      return
    }
    setForm({
      Name: match.Name || '',
      EmployeeId: match.EmployeeId || '',
      Department: match.Department || '',
      Region: match.Region || '',
      UserType: match.UserType || '',
      Group: match.Group || match.RequestedGroup || '',
      Duration: match.Duration || '',
      ManagerApproval: match.ManagerApproval || '',
      ManagerEmail: match.ManagerEmail || '',
      Status: match.Status || 'Active'
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      await apiRequest(`/users/${encodeURIComponent(email.trim())}`, { method: 'PUT', body: JSON.stringify(form) })
      showToast(`User profile modified for ${email.trim().toLowerCase()}.`)
    } catch (error) {
      showToast(error.message, 'error')
    }
  }

  return (
    <section className="panel form-panel">
      <div className="section-heading">
        <h2>Modify User</h2>
        <span>Search by email before editing</span>
      </div>
      <div className="lookup-row">
        <input id="input-modify-email-search" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="user@broadriver.com" />
        <button id="btn-search-modify-user" type="button" onClick={findUser}>Search</button>
      </div>
      {form && (
        <UserForm
          form={form}
          groups={groups}
          departments={departments}
          includeStatus
          submitId="btn-modify-user"
          submitLabel="Save Changes"
          onChange={(field, value) => setForm((current) => ({ ...current, [field]: value }))}
          onSubmit={handleSubmit}
        />
      )}
    </section>
  )
}

function DeleteUser({ showToast }) {
  const [email, setEmail] = useState('')
  const [user, setUser] = useState(null)
  const [users, setUsers] = useState([])

  useEffect(() => {
    apiRequest('/users')
      .then(setUsers)
      .catch((error) => showToast(error.message, 'error'))
  }, [showToast])

  function findUser() {
    const match = users.find((item) => item.Email.toLowerCase() === email.trim().toLowerCase())
    if (!match) {
      showToast('User not found.', 'error')
      setUser(null)
      return
    }
    setUser(match)
  }

  async function deleteUser() {
    try {
      const updated = await apiRequest(`/users/${encodeURIComponent(email.trim())}`, { method: 'DELETE' })
      setUser(updated)
      showToast(`User account marked as deleted for ${email.trim().toLowerCase()}`)
    } catch (error) {
      showToast(error.message, 'error')
    }
  }

  return (
    <section className="panel form-panel">
      <div className="section-heading">
        <h2>Delete User</h2>
        <span>Status changes to Deleted</span>
      </div>
      <div className="lookup-row">
        <input id="input-delete-email-search" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="user@broadriver.com" />
        <button id="btn-search-delete-user" type="button" onClick={findUser}>Search</button>
      </div>
      {user && (
        <div className="detail-panel" id="delete-user-details">
          <DataTable columns={userTableColumns.filter((column) => !['CreatedDate', 'ModifiedDate'].includes(column))} rows={[user]} />
          <button id="btn-delete-user" className="danger" type="button" onClick={deleteUser}>Mark User Deleted</button>
        </div>
      )}
    </section>
  )
}

function UserForm({ title, form, groups, departments = defaultDepartments, includeStatus = false, submitId, submitLabel, onChange, onSubmit }) {
  return (
    <section className={title ? 'panel form-panel' : 'embedded-form'}>
      {title && (
        <div className="section-heading">
          <h2>{title}</h2>
          <span>Excel-backed user provisioning</span>
        </div>
      )}
      <form className="entity-form" onSubmit={onSubmit}>
        <label>
          User Name
          <input id="input-name" value={form.Name || ''} onChange={(event) => onChange('Name', event.target.value)} required />
        </label>
        <label>
          Employee ID
          <input id="input-employee-id" value={form.EmployeeId || ''} onChange={(event) => onChange('EmployeeId', event.target.value)} required />
        </label>
        {form.Email !== undefined && (
          <label>
            Email Address
            <input id="input-email" type="email" value={form.Email || ''} onChange={(event) => onChange('Email', event.target.value)} required />
          </label>
        )}
        <label>
          Department
          <input id="input-department" list="standard-departments" value={form.Department || ''} onChange={(event) => onChange('Department', event.target.value)} required />
          <datalist id="standard-departments">
            {departments.map((department) => <option key={department} value={department} />)}
          </datalist>
        </label>
        <label>
          Region
          <input id="input-region" value={form.Region || ''} onChange={(event) => onChange('Region', event.target.value)} required />
        </label>
        <label>
          User Type
          <select id="input-user-type" value={form.UserType || ''} onChange={(event) => onChange('UserType', event.target.value)} required>
            <option value="">Select user type</option>
            <option value="Employee">Employee</option>
            <option value="Contractor">Contractor</option>
            <option value="Vendor">Vendor</option>
            <option value="Service Account">Service Account</option>
          </select>
        </label>
        <label>
          Requested Group
          <input id="input-group" list="standard-groups" value={form.Group || ''} onChange={(event) => onChange('Group', event.target.value)} required />
          <datalist id="standard-groups">
            {groups.map((group) => <option key={group.GroupId} value={group.GroupName} />)}
          </datalist>
        </label>
        <label>
          Duration
          <input id="input-duration" value={form.Duration || ''} onChange={(event) => onChange('Duration', event.target.value)} placeholder="90 days" required />
        </label>
        <label>
          Manager Approval
          <select id="input-manager-approval" value={form.ManagerApproval || ''} onChange={(event) => onChange('ManagerApproval', event.target.value)} required>
            <option value="">Select approval</option>
            <option value="Yes">Yes</option>
            <option value="No">No</option>
            <option value="Pending">Pending</option>
          </select>
        </label>
        <label>
          Manager Email
          <input id="input-manager-email" type="email" value={form.ManagerEmail || ''} onChange={(event) => onChange('ManagerEmail', event.target.value)} />
        </label>
        {includeStatus && (
          <label>
            Status
            <select id="input-status" value={form.Status || 'Active'} onChange={(event) => onChange('Status', event.target.value)}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Deleted">Deleted</option>
            </select>
          </label>
        )}
        <div className="form-actions">
          <button id={submitId} type="submit">{submitLabel}</button>
        </div>
      </form>
    </section>
  )
}

function DataTable({ id, columns, rows }) {
  return (
    <div className="table-wrap">
      <table id={id}>
        <thead>
          <tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length}>No records found.</td></tr>
          ) : (
            rows.map((row, index) => (
              <tr key={row.UserId || row.GroupId || row.LogId || index}>
                {columns.map((column) => <td key={column}>{row[column]}</td>)}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

function formatDateTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString()
}

export default App
