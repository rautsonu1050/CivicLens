export const ROLES = {
  CITIZEN: 'citizen',
  AUTHORITY: 'authority',
};

export const ROLE_LABELS = {
  [ROLES.CITIZEN]: 'Citizen',
  [ROLES.AUTHORITY]: 'Authority Officer',
};

export const ROLE_DEFAULT_ROUTES = {
  [ROLES.CITIZEN]: '/citizen/overview',
  [ROLES.AUTHORITY]: '/authority/overview',
};

export const isAuthorityRole = (role) => role === ROLES.AUTHORITY;
export const isCitizenRole = (role) => role === ROLES.CITIZEN;