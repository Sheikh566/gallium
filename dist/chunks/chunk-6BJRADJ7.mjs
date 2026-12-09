"use client";

// src/provider.ts
import * as React from "react";
var R = React;
function fill(s, n) {
  return s.replace(/\{n\}/g, String(n));
}
function fillToken(s, key, value) {
  return s.split("{" + key + "}").join(String(value));
}
var STRINGS = {
  loading: "Loading",
  dismiss: "Dismiss",
  close: "Close",
  notifications: "Notifications",
  increase: "Increase",
  decrease: "Decrease",
  minimum: "Minimum",
  maximum: "Maximum",
  charactersLeft: "{n} characters left",
  pagination: "Pagination",
  previousPage: "Previous page",
  nextPage: "Next page",
  page: "Page {n}",
  breadcrumb: "Breadcrumb",
  showMore: "Show {n} more levels",
  completed: "completed",
  online: "Online",
  away: "Away",
  busy: "Busy",
  offline: "Offline",
  selectAllRows: "Select all rows",
  selectRow: "Select row {n}",
  noResults: "No results",
  loadingTable: "Loading",
  clearSelection: "Clear selection",
  removeItem: "Remove {item}",
  noOptions: "No matching options",
  selectOption: "Select an option.",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  chooseDate: "Choose a date",
  chooseDateRange: "Choose a date range",
  chooseStartDate: "Choose a start date",
  chooseEndDate: "Choose an end date",
  datePresets: "Presets",
  presetToday: "Today",
  presetYesterday: "Yesterday",
  presetLast7Days: "Last 7 days",
  presetLast30Days: "Last 30 days",
  presetThisMonth: "This month",
  clearDate: "Clear",
  dateTooEarly: "Choose {date} or later.",
  dateTooLate: "Choose {date} or earlier.",
  commandPalette: "Command palette",
  searchCommands: "Type a command or search\u2026",
  noCommands: "No matching commands",
  skipToMain: "Skip to main content",
  sidebar: "Sidebar",
  toggleSidebar: "Toggle sidebar",
  invalidNumber: "Enter a valid number"
};
var Ctx = R.createContext({ strings: STRINGS, mode: "metal", roomTracking: true, density: "comfortable" });
function GalliumProvider(p) {
  const parent = R.useContext(Ctx);
  const s = p.strings;
  const value = R.useMemo(() => ({
    alloy: p.alloy || parent.alloy,
    size: p.size || parent.size,
    strings: s ? Object.assign({}, parent.strings, s) : parent.strings,
    mode: p.mode || parent.mode,
    roomTracking: p.roomTracking == null ? parent.roomTracking : p.roomTracking,
    density: p.density || parent.density
  }), [parent, p.alloy, p.size, s && JSON.stringify(s), p.mode, p.roomTracking, p.density]);
  const children = p.density ? R.createElement("div", { "data-density": p.density, style: { display: "contents" } }, p.children) : p.children;
  return R.createElement(Ctx.Provider, { value }, children);
}
function useGallium() {
  return R.useContext(Ctx);
}

export {
  fill,
  fillToken,
  GalliumProvider,
  useGallium
};
//# sourceMappingURL=chunk-6BJRADJ7.mjs.map