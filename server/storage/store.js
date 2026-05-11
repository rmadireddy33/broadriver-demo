const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");

const storageDir = __dirname;
const dataDir = path.join(__dirname, "../data");
const workbookPath = path.join(storageDir, "broadriver_users.xlsx");
const fallbackPath = path.join(dataDir, "broadriver_users.json");

const defaultGroups = [
  "BR_Admin",
  "BR_Finance_ReadOnly",
  "BR_Finance_Editor",
  "BR_HR_ReadOnly",
  "BR_HR_Manager",
  "BR_IT_Support",
  "BR_Operations_User",
  "BR_Operations_Manager",
  "BR_Audit_ReadOnly",
  "BR_Compliance_Analyst"
];

const defaultUsers = [
  {
    email: "alex.morgan@broadriver.local",
    firstName: "Alex",
    lastName: "Morgan",
    department: "Finance",
    title: "Finance Analyst",
    status: "Active",
    groups: "BR_Finance_ReadOnly, BR_Compliance_Analyst"
  },
  {
    email: "jamie.chen@broadriver.local",
    firstName: "Jamie",
    lastName: "Chen",
    department: "Operations",
    title: "Operations Manager",
    status: "Active",
    groups: "BR_Operations_Manager"
  }
];

function ensureFolders() {
  fs.mkdirSync(storageDir, { recursive: true });
  fs.mkdirSync(dataDir, { recursive: true });
}

function now() {
  return new Date().toISOString();
}

function createInitialState() {
  return {
    users: defaultUsers,
    groups: defaultGroups.map((name) => ({ name, description: `${name} access group` })),
    logs: [
      {
        id: `log-${Date.now()}`,
        timestamp: now(),
        action: "storage.initialized",
        actor: "system",
        target: "BroadRiver demo",
        detail: "Created default Users, Groups, and Logs storage."
      }
    ]
  };
}

function sheetToJson(workbook, sheetName) {
  const sheet = workbook.Sheets[sheetName];
  return sheet ? XLSX.utils.sheet_to_json(sheet, { defval: "" }) : [];
}

function readExcel() {
  const workbook = XLSX.readFile(workbookPath);
  return {
    users: sheetToJson(workbook, "Users"),
    groups: sheetToJson(workbook, "Groups"),
    logs: sheetToJson(workbook, "Logs")
  };
}

function readJson() {
  return JSON.parse(fs.readFileSync(fallbackPath, "utf8"));
}

function shouldReadJsonFallback() {
  if (!fs.existsSync(fallbackPath)) {
    return false;
  }

  if (!fs.existsSync(workbookPath)) {
    return true;
  }

  const fallbackModified = fs.statSync(fallbackPath).mtimeMs;
  const workbookModified = fs.statSync(workbookPath).mtimeMs;
  return fallbackModified > workbookModified;
}

function writeJson(state) {
  ensureFolders();
  fs.writeFileSync(fallbackPath, JSON.stringify(state, null, 2));
}

function writeExcel(state) {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(state.users), "Users");
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(state.groups), "Groups");
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(state.logs), "Logs");
  XLSX.writeFile(workbook, workbookPath);
}

function normalizeState(state) {
  return {
    users: Array.isArray(state.users) ? state.users : [],
    groups: Array.isArray(state.groups) && state.groups.length
      ? state.groups
      : defaultGroups.map((name) => ({ name, description: `${name} access group` })),
    logs: Array.isArray(state.logs) ? state.logs : []
  };
}

function loadState() {
  ensureFolders();

  if (shouldReadJsonFallback()) {
    return normalizeState(readJson());
  }

  if (!fs.existsSync(workbookPath)) {
    const initialState = createInitialState();
    saveState(initialState);
    return initialState;
  }

  try {
    return normalizeState(readExcel());
  } catch (excelError) {
    if (fs.existsSync(fallbackPath)) {
      return normalizeState(readJson());
    }

    const initialState = createInitialState();
    initialState.logs.push({
      id: `log-${Date.now()}-excel-read-failed`,
      timestamp: now(),
      action: "storage.excel_read_failed",
      actor: "system",
      target: workbookPath,
      detail: excelError.message
    });
    saveState(initialState);
    return initialState;
  }
}

function saveState(state) {
  ensureFolders();
  const normalized = normalizeState(state);

  try {
    writeExcel(normalized);
    return { mode: "excel", path: workbookPath };
  } catch (excelError) {
    normalized.logs.push({
      id: `log-${Date.now()}-excel-write-failed`,
      timestamp: now(),
      action: "storage.excel_write_failed",
      actor: "system",
      target: workbookPath,
      detail: `Excel write failed; wrote JSON fallback. ${excelError.message}`
    });
    writeJson(normalized);
    return { mode: "json", path: fallbackPath };
  }
}

function addLog(state, action, target, detail, actor = "ui-demo") {
  state.logs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: now(),
    action,
    actor,
    target,
    detail
  });
  state.logs = state.logs.slice(0, 250);
}

module.exports = {
  addLog,
  loadState,
  saveState,
  workbookPath,
  fallbackPath
};
