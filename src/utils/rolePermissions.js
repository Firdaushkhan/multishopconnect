/**
 * ROLE PERMISSION UTILS
 * ---------------------
 * This file is the SINGLE SOURCE OF TRUTH for role-based permissions.
 * DO NOT add UI logic here.
 * DO NOT add side effects.
 */

/* ===================== BASIC ROLE CHECKS ===================== */

export const isUser = (currentUser) =>
  currentUser?.role === "user";

export const isAdmin = (currentUser) =>
  currentUser?.role === "admin";

export const isMaster = (currentUser) =>
  currentUser?.role === "master";

export const isIntern = (currentUser) =>
  currentUser?.role === "intern";

/* ===================== USER PERMISSIONS ===================== */

// User can create demand
export const canCreateDemand = (currentUser) =>
  isUser(currentUser);

// User can accept / reject offers
export const canAcceptOffer = (currentUser) =>
  isUser(currentUser);

// User can approve / not approve shops
export const canApproveShop = (currentUser) =>
  isUser(currentUser);

// User can view own dashboard
export const canViewUserDashboard = (currentUser) =>
  isUser(currentUser);

/* ===================== ADMIN PERMISSIONS ===================== */

// Admin can manage users (create / activate / deactivate)
export const canManageUsers = (currentUser) =>
  isAdmin(currentUser);

// Admin dashboard access
export const canViewAdminDashboard = (currentUser) =>
  isAdmin(currentUser);

/* ===================== MASTER & INTERN (VIEW ONLY) ===================== */

// Master can view all dashboards (view only)
export const canMasterViewAll = (currentUser) =>
  isMaster(currentUser);

// Intern can only view intern dashboard
export const canViewInternDashboard = (currentUser) =>
  isIntern(currentUser);

/* ===================== ACTION BLOCKERS ===================== */

// Master & Intern can perform NO actions
export const isViewOnlyRole = (currentUser) =>
  isMaster(currentUser) || isIntern(currentUser);
