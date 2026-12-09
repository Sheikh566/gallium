"use client";
import {
  useGallium
} from "./chunk-6BJRADJ7.mjs";
import {
  cx,
  h,
  omit
} from "./chunk-L5JDR3PL.mjs";

// src/components/AppShell.ts
import * as React from "react";
var R = React;
function len(v) {
  return typeof v === "number" ? v + "px" : v;
}
function Chevron() {
  return h(
    "svg",
    { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", "aria-hidden": true, focusable: "false" },
    h("path", { d: "M10 3.5 5.5 8l4.5 4.5", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" })
  );
}
var AppShell = R.forwardRef(function AppShell2(p, ref) {
  const strings = useGallium().strings;
  const ctrl = p.collapsed !== void 0;
  const [own, setOwn] = R.useState(!!p.defaultCollapsed);
  const collapsible = !!p.collapsible;
  const collapsed = collapsible && (ctrl ? !!p.collapsed : own);
  const mainId = p.mainId || "ga-main";
  const sideId = R.useId() + "side";
  const mainRef = R.useRef(null);
  const hasSidebar = p.sidebar != null || p.sidebarHeader != null || p.sidebarFooter != null;
  const hasMobile = p.mobileNav != null && p.mobileNav !== false;
  function toggle() {
    const next = !collapsed;
    if (!ctrl) setOwn(next);
    if (p.onCollapsedChange) p.onCollapsedChange(next);
  }
  const style = Object.assign({
    "--ga-shell-sidebar-width": len(p.sidebarWidth != null ? p.sidebarWidth : 248),
    "--ga-shell-collapsed-width": len(p.collapsedWidth != null ? p.collapsedWidth : 68)
  }, p.style);
  const rest = omit(p, [
    "sidebar",
    "sidebarHeader",
    "sidebarFooter",
    "sidebarLabel",
    "header",
    "mobileNav",
    "collapsible",
    "collapsed",
    "defaultCollapsed",
    "onCollapsedChange",
    "collapseLabel",
    "skipLabel",
    "mainId",
    "sidebarWidth",
    "collapsedWidth",
    "children",
    "className",
    "style"
  ]);
  const toggleBtn = collapsible ? h("button", {
    type: "button",
    className: "ga-shell__collapse",
    "aria-label": p.collapseLabel || strings.toggleSidebar,
    "aria-expanded": !collapsed,
    "aria-controls": sideId,
    onClick: toggle
  }, h(Chevron)) : null;
  const aside = hasSidebar ? h(
    "aside",
    { id: sideId, className: "ga-shell__sidebar", "aria-label": p.sidebarLabel || strings.sidebar },
    p.sidebarHeader != null || toggleBtn ? h(
      "div",
      { className: "ga-shell__sidebar-header" },
      p.sidebarHeader != null ? h("div", { className: "ga-shell__brand" }, p.sidebarHeader) : null,
      toggleBtn
    ) : null,
    h("div", { className: "ga-shell__sidebar-body" }, p.sidebar),
    p.sidebarFooter != null ? h("div", { className: "ga-shell__sidebar-footer" }, p.sidebarFooter) : null
  ) : null;
  return h(
    "div",
    Object.assign(rest, {
      ref,
      style,
      className: cx("ga-shell", !hasSidebar && "ga-shell--no-sidebar", hasMobile && "ga-shell--mobile-nav", p.className),
      "data-collapsed": collapsed ? "" : void 0
    }),
    h(
      "a",
      { className: "ga-shell__skip", href: "#" + mainId, onClick: () => {
        if (mainRef.current) mainRef.current.focus();
      } },
      p.skipLabel || strings.skipToMain
    ),
    aside,
    h(
      "div",
      { className: "ga-shell__body" },
      p.header != null ? h("header", { className: "ga-shell__header" }, p.header) : null,
      h("main", { ref: mainRef, id: mainId, tabIndex: -1, className: "ga-shell__main" }, p.children)
    ),
    hasMobile ? h("div", { className: "ga-shell__mobile-nav" }, p.mobileNav) : null
  );
});

export {
  AppShell
};
//# sourceMappingURL=chunk-GC7QAOEU.mjs.map