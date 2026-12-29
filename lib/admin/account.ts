export const ADMIN_USERNAME = 'admin'

export const ADMIN_ROLES = ['admin', 'super_admin'] as const

export type AdministratorIdentity = {
  username: string | null
  role: string
  accountStatus: string
}

export function isAdministratorRole(role: unknown): boolean {
  return typeof role === 'string' && (ADMIN_ROLES as readonly string[]).includes(role)
}

/** The dashboard has a single authorised administrator: the active `admin` account. */
export function isAuthorisedAdministrator(identity: AdministratorIdentity | null): boolean {
  return Boolean(
    identity &&
      identity.username?.toLowerCase() === ADMIN_USERNAME &&
      isAdministratorRole(identity.role) &&
      identity.accountStatus === 'active',
  )
}
