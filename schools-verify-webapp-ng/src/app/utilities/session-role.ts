// Presentation only: the API remains authoritative for all protected operations.
export function sessionHasRole(role: string): boolean {
  try {
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    return Array.isArray(user?.roles) && user.roles.includes(role);
  } catch {
    return false;
  }
}
