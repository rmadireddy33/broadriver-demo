const fs = require('fs')
const path = require('path')
const XLSX = require('xlsx')

const dataDir = path.join(__dirname, 'data')
const excelPath = path.join(dataDir, 'broadriver_users.xlsx')

const userHeaders = [
  'UserId',
  'Name',
  'EmployeeId',
  'Email',
  'Department',
  'Region',
  'UserType',
  'Group',
  'RequestedGroup',
  'Duration',
  'ManagerApproval',
  'ManagerEmail',
  'Status',
  'CreatedDate',
  'ModifiedDate'
]

const groupHeaders = ['GroupId', 'GroupName', 'Description']
const logHeaders = ['LogId', 'Timestamp', 'Action', 'Message', 'Status']
const departments = [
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

const standardGroups = [
  ['GRP-001', 'BR_Admin', 'Full administrative access for BroadRiver portal operations.'],
  ['GRP-002', 'BR_Finance_ReadOnly', 'Read-only access to finance records and reporting.'],
  ['GRP-003', 'BR_Finance_Editor', 'Editor access for finance workflows and records.'],
  ['GRP-004', 'BR_HR_ReadOnly', 'Read-only access to HR reference data.'],
  ['GRP-005', 'BR_HR_Manager', 'Manager access to HR provisioning workflows.'],
  ['GRP-006', 'BR_IT_Support', 'IT support access for account maintenance.'],
  ['GRP-007', 'BR_Operations_User', 'Standard operations application access.'],
  ['GRP-008', 'BR_Operations_Manager', 'Manager access for operations oversight.'],
  ['GRP-009', 'BR_Audit_ReadOnly', 'Read-only access for audit reviews.'],
  ['GRP-010', 'BR_Compliance_Analyst', 'Compliance analyst access for monitoring tasks.'],
  ['GRP-011', 'AP_APPROVER', 'Accounts payable approval access for invoice and payment workflows.']
]

const seedUsers = [
  ['USR-1001', 'John Smith', '12345', 'john.smith@test.com', 'Finance', 'Tampa', 'Contractor', 'AP_APPROVER', 'AP_APPROVER', '90 days', 'Yes', 'linda.chen@broadriver.com', 'Active', '2026-05-08', '2026-05-08'],
  ['USR-1002', 'Jane Doe', '12346', 'jane.doe@broadriver.com', 'Human Resources', 'Charlotte', 'Employee', 'BR_HR_Manager', 'BR_HR_Manager', 'Permanent', 'Yes', 'linda.chen@broadriver.com', 'Active', '2026-05-08', '2026-05-08'],
  ['USR-1003', 'Mark Taylor', '12347', 'mark.taylor@broadriver.com', 'Operations', 'Dallas', 'Employee', 'BR_Operations_User', 'BR_Operations_User', 'Permanent', 'Yes', 'david.kim@broadriver.com', 'Deleted', '2026-05-07', '2026-05-08'],
  ['USR-1004', 'Ava Patel', '12348', 'ava.patel@broadriver.com', 'Compliance', 'Tampa', 'Contractor', 'BR_Compliance_Analyst', 'BR_Compliance_Analyst', '180 days', 'Yes', 'maria.garcia@broadriver.com', 'Active', '2026-05-08', '2026-05-08'],
  ['USR-1005', 'Liam Brooks', '12349', 'liam.brooks@broadriver.com', 'Information Technology', 'Remote', 'Employee', 'BR_IT_Support', 'BR_IT_Support', 'Permanent', 'Yes', 'nora.hill@broadriver.com', 'Active', '2026-05-09', '2026-05-09'],
  ['USR-1006', 'Mia Rodriguez', '12350', 'mia.rodriguez@broadriver.com', 'Accounting', 'Charlotte', 'Employee', 'BR_Finance_Editor', 'BR_Finance_Editor', 'Permanent', 'Pending', 'linda.chen@broadriver.com', 'Inactive', '2026-05-09', '2026-05-10'],
  ['USR-1007', 'Noah Wilson', '12351', 'noah.wilson@broadriver.com', 'Legal', 'Dallas', 'Vendor', 'BR_Audit_ReadOnly', 'BR_Audit_ReadOnly', '30 days', 'Yes', 'maria.garcia@broadriver.com', 'Active', '2026-05-10', '2026-05-10']
]

const seedLogs = [
  ['LOG-1001', new Date().toISOString(), 'CreateUser', 'User account created for John Smith', 'Success'],
  ['LOG-1002', new Date().toISOString(), 'AssignGroup', 'User assigned to Finance_ReadOnly group', 'Success'],
  ['LOG-1003', new Date().toISOString(), 'ModifyUser', 'User profile modified for jane.doe@broadriver.com', 'Success'],
  ['LOG-1004', new Date().toISOString(), 'DeleteUser', 'User account deleted for mark.taylor@broadriver.com', 'Success'],
  ['LOG-1005', new Date().toISOString(), 'ListGroups', 'Group lookup completed successfully', 'Success'],
  ['LOG-1006', new Date().toISOString(), 'ExcelStorage', 'Excel storage updated successfully', 'Success']
]

function rowsToSheet(headers, rows) {
  return XLSX.utils.aoa_to_sheet([headers, ...rows])
}

function ensureWorkbook() {
  fs.mkdirSync(dataDir, { recursive: true })

  if (fs.existsSync(excelPath)) {
    const stats = fs.statSync(excelPath)
    if (stats.size > 0 && migrateWorkbook()) {
      return
    }
    fs.rmSync(excelPath, { force: true })
  }

  createSeedWorkbook()
}

function createSeedWorkbook() {
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, rowsToSheet(userHeaders, seedUsers), 'Users')
  XLSX.utils.book_append_sheet(workbook, rowsToSheet(groupHeaders, standardGroups), 'Groups')
  XLSX.utils.book_append_sheet(workbook, rowsToSheet(logHeaders, seedLogs), 'Logs')
  XLSX.writeFile(workbook, excelPath)
}

function ensureSeedRows(workbook) {
  let changed = false
  const users = workbook.Sheets.Users ? XLSX.utils.sheet_to_json(workbook.Sheets.Users, { defval: '' }) : []
  const groups = workbook.Sheets.Groups ? XLSX.utils.sheet_to_json(workbook.Sheets.Groups, { defval: '' }) : []
  const logs = workbook.Sheets.Logs ? XLSX.utils.sheet_to_json(workbook.Sheets.Logs, { defval: '' }) : []
  const seededUsers = seedUsers.map((row) => rowToObject(userHeaders, row))
  const seededGroups = standardGroups.map((row) => rowToObject(groupHeaders, row))

  if (users.length === 0) {
    replaceSheet(workbook, 'Users', userHeaders, seededUsers)
    changed = true
  } else {
    const userIds = new Set(users.map((user) => user.UserId))
    const missingUsers = seededUsers.filter((user) => !userIds.has(user.UserId))
    if (missingUsers.length) {
      replaceSheet(workbook, 'Users', userHeaders, [...users, ...missingUsers])
      changed = true
    }
  }

  if (groups.length === 0) {
    replaceSheet(workbook, 'Groups', groupHeaders, seededGroups)
    changed = true
  } else {
    const groupNames = new Set(groups.map((group) => group.GroupName))
    const missingGroups = seededGroups.filter((group) => !groupNames.has(group.GroupName))
    if (missingGroups.length) {
      replaceSheet(workbook, 'Groups', groupHeaders, [...groups, ...missingGroups])
      changed = true
    }
  }

  if (logs.length === 0) {
    replaceSheet(workbook, 'Logs', logHeaders, seedLogs.map((row) => rowToObject(logHeaders, row)))
    changed = true
  }

  return changed
}

function rowToObject(headers, row) {
  return Object.fromEntries(headers.map((header, index) => [header, row[index] || '']))
}

function migrateWorkbook() {
  let workbook
  try {
    workbook = XLSX.readFile(excelPath, { cellDates: false })
  } catch (_error) {
    return false
  }

  let changed = ensureSeedRows(workbook)

  if (!workbook.Sheets.Users || !workbook.Sheets.Groups || !workbook.Sheets.Logs) {
    createSeedWorkbook()
    return
  }

  if (workbook.Sheets.Users) {
    const users = XLSX.utils.sheet_to_json(workbook.Sheets.Users, { defval: '' }).map((user) => ({
      UserId: user.UserId || '',
      Name: user.Name || '',
      EmployeeId: user.EmployeeId || user.EmployeeID || '',
      Email: user.Email || '',
      Department: user.Department || '',
      Region: user.Region || '',
      UserType: user.UserType || '',
      Group: user.Group || user.RequestedGroup || '',
      RequestedGroup: user.RequestedGroup || user.Group || '',
      Duration: user.Duration || '',
      ManagerApproval: user.ManagerApproval || '',
      ManagerEmail: user.ManagerEmail || '',
      Status: user.Status || 'Active',
      CreatedDate: user.CreatedDate || '',
      ModifiedDate: user.ModifiedDate || ''
    }))
    replaceSheet(workbook, 'Users', userHeaders, users)
    changed = true
  }

  if (workbook.Sheets.Groups) {
    const groups = XLSX.utils.sheet_to_json(workbook.Sheets.Groups, { defval: '' })
    if (!groups.some((group) => group.GroupName === 'AP_APPROVER')) {
      groups.push({
        GroupId: 'GRP-011',
        GroupName: 'AP_APPROVER',
        Description: 'Accounts payable approval access for invoice and payment workflows.'
      })
      replaceSheet(workbook, 'Groups', groupHeaders, groups)
      changed = true
    }
  }

  if (changed) {
    XLSX.writeFile(workbook, excelPath)
  }

  return true
}

function readWorkbook() {
  ensureWorkbook()
  return XLSX.readFile(excelPath, { cellDates: false })
}

function writeWorkbook(workbook) {
  XLSX.writeFile(workbook, excelPath)
}

function readSheet(name) {
  const workbook = readWorkbook()
  const sheet = workbook.Sheets[name]
  return sheet ? XLSX.utils.sheet_to_json(sheet, { defval: '' }) : []
}

function replaceSheet(workbook, name, headers, records) {
  workbook.Sheets[name] = XLSX.utils.json_to_sheet(records, { header: headers })
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

function nextId(records, field, prefix, startAt = 1001) {
  const max = records.reduce((currentMax, record) => {
    const raw = String(record[field] || '')
    const number = Number.parseInt(raw.replace(`${prefix}-`, ''), 10)
    return Number.isFinite(number) ? Math.max(currentMax, number) : currentMax
  }, startAt - 1)
  return `${prefix}-${max + 1}`
}

function getUsers() {
  return readSheet('Users')
}

function getGroups() {
  return readSheet('Groups')
}

function getDepartments() {
  const known = getUsers().map((user) => user.Department).filter(Boolean)
  return Array.from(new Set([...departments, ...known])).sort()
}

function getLogs(limit) {
  const logs = readSheet('Logs').sort((a, b) => String(b.Timestamp).localeCompare(String(a.Timestamp)))
  return limit ? logs.slice(0, limit) : logs
}

function addLog(action, message, status = 'Success') {
  const workbook = readWorkbook()
  const logs = XLSX.utils.sheet_to_json(workbook.Sheets.Logs, { defval: '' })
  logs.push({
    LogId: nextId(logs, 'LogId', 'LOG'),
    Timestamp: new Date().toISOString(),
    Action: action,
    Message: message,
    Status: status
  })
  replaceSheet(workbook, 'Logs', logHeaders, logs)
  writeWorkbook(workbook)
}

function getDashboard() {
  const users = getUsers()
  const groups = getGroups()
  const currentDate = today()

  return {
    totalUsers: users.length,
    totalGroups: groups.length,
    usersCreatedToday: users.filter((user) => user.CreatedDate === currentDate).length,
    recentLogs: getLogs(8)
  }
}

function createUser(payload) {
  const workbook = readWorkbook()
  const users = XLSX.utils.sheet_to_json(workbook.Sheets.Users, { defval: '' })
  const groups = XLSX.utils.sheet_to_json(workbook.Sheets.Groups, { defval: '' })
  const email = String(payload.Email || payload.email || '').trim().toLowerCase()
  const group = String(payload.Group || payload.group || payload.RequestedGroup || payload.requestedGroup || '').trim()

  if (!email || !payload.Name) {
    const error = new Error('Name and email are required.')
    error.statusCode = 400
    throw error
  }

  if (users.some((user) => String(user.Email).toLowerCase() === email)) {
    const error = new Error('A user with this email already exists.')
    error.statusCode = 409
    throw error
  }

  if (!groups.some((item) => item.GroupName === group)) {
    const error = new Error('Group must be selected from the standard BroadRiver groups.')
    error.statusCode = 400
    throw error
  }

  const date = today()
  const user = {
    UserId: nextId(users, 'UserId', 'USR'),
    Name: String(payload.Name || payload.name).trim(),
    EmployeeId: String(payload.EmployeeId || payload.EmployeeID || payload.employeeId || '').trim(),
    Email: email,
    Department: String(payload.Department || payload.department || '').trim(),
    Region: String(payload.Region || payload.region || '').trim(),
    UserType: String(payload.UserType || payload.userType || '').trim(),
    Group: group,
    RequestedGroup: group,
    Duration: String(payload.Duration || payload.duration || '').trim(),
    ManagerApproval: String(payload.ManagerApproval || payload.managerApproval || '').trim(),
    ManagerEmail: String(payload.ManagerEmail || payload.managerEmail || '').trim().toLowerCase(),
    Status: 'Active',
    CreatedDate: date,
    ModifiedDate: date
  }

  users.push(user)
  replaceSheet(workbook, 'Users', userHeaders, users)
  writeWorkbook(workbook)
  addLog('CreateUser', `User account created for ${user.Name}`)
  addLog('ExcelStorage', 'Excel storage updated successfully')
  return user
}

function updateUser(email, payload) {
  const workbook = readWorkbook()
  const users = XLSX.utils.sheet_to_json(workbook.Sheets.Users, { defval: '' })
  const groups = XLSX.utils.sheet_to_json(workbook.Sheets.Groups, { defval: '' })
  const normalizedEmail = String(email).trim().toLowerCase()
  const index = users.findIndex((user) => String(user.Email).toLowerCase() === normalizedEmail)

  if (index === -1) {
    const error = new Error('User not found.')
    error.statusCode = 404
    throw error
  }

  const group = String(payload.Group || payload.group || payload.RequestedGroup || payload.requestedGroup || users[index].Group).trim()
  if (!groups.some((item) => item.GroupName === group)) {
    const error = new Error('Group must be selected from the standard BroadRiver groups.')
    error.statusCode = 400
    throw error
  }

  users[index] = {
    ...users[index],
    Name: String(payload.Name || payload.name || users[index].Name).trim(),
    EmployeeId: String(payload.EmployeeId || payload.EmployeeID || payload.employeeId || users[index].EmployeeId || '').trim(),
    Department: String(payload.Department || payload.department || users[index].Department || '').trim(),
    Region: String(payload.Region || payload.region || users[index].Region || '').trim(),
    UserType: String(payload.UserType || payload.userType || users[index].UserType || '').trim(),
    Group: group,
    RequestedGroup: group,
    Duration: String(payload.Duration || payload.duration || users[index].Duration || '').trim(),
    ManagerApproval: String(payload.ManagerApproval || payload.managerApproval || users[index].ManagerApproval || '').trim(),
    ManagerEmail: String(payload.ManagerEmail || payload.managerEmail || users[index].ManagerEmail).trim().toLowerCase(),
    Status: String(payload.Status || payload.status || users[index].Status).trim(),
    ModifiedDate: today()
  }

  replaceSheet(workbook, 'Users', userHeaders, users)
  writeWorkbook(workbook)
  addLog('ModifyUser', `User profile modified for ${normalizedEmail}`)
  addLog('ExcelStorage', 'Excel storage updated successfully')
  return users[index]
}

function markUserDeleted(email) {
  const workbook = readWorkbook()
  const users = XLSX.utils.sheet_to_json(workbook.Sheets.Users, { defval: '' })
  const normalizedEmail = String(email).trim().toLowerCase()
  const index = users.findIndex((user) => String(user.Email).toLowerCase() === normalizedEmail)

  if (index === -1) {
    const error = new Error('User not found.')
    error.statusCode = 404
    throw error
  }

  users[index] = {
    ...users[index],
    Status: 'Deleted',
    ModifiedDate: today()
  }

  replaceSheet(workbook, 'Users', userHeaders, users)
  writeWorkbook(workbook)
  addLog('DeleteUser', `User account marked as deleted for ${normalizedEmail}`)
  addLog('ExcelStorage', 'Excel storage updated successfully')
  return users[index]
}

ensureWorkbook()

module.exports = {
  createUser,
  getDashboard,
  getDepartments,
  getGroups,
  getLogs,
  getUsers,
  markUserDeleted,
  updateUser
}
