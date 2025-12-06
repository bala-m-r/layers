export const isAdmin = (roles) => {
  if (!roles || roles.length === 0) return false;
  return roles.some(role => {
    const roleStr = typeof role === 'string' ? role : (role.roleName || role);
    return roleStr === 'ROLE_ADMIN' || roleStr === 'ADMIN' || roleStr.includes('ADMIN');
  });
};

