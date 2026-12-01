import { api } from "./client"
import type { AccountStatusFilter, AdminServer, AdminUser, AdminUserPage } from "./types"

interface BackendAdminUser {
  id: string
  name: string
  email: string
  role: string
  avatar_url: string | null
  is_active: boolean
  created_at: string
}

interface BackendAdminServer {
  id: string
  name: string
  icon_url: string | null
  owner_id: string
  member_count: number
  created_at: string
  suspended: boolean
  suspended_at: string | null
}

function toAdminUser(user: BackendAdminUser): AdminUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatar_url,
    isActive: user.is_active,
    createdAt: user.created_at,
  }
}

function toAdminServer(server: BackendAdminServer): AdminServer {
  return {
    id: server.id,
    name: server.name,
    iconUrl: server.icon_url,
    ownerId: server.owner_id,
    memberCount: server.member_count,
    createdAt: server.created_at,
    suspended: server.suspended,
    suspendedAt: server.suspended_at,
  }
}

export async function getUsers(params: {
  query?: string
  status?: AccountStatusFilter
  limit?: number
  offset?: number
}): Promise<AdminUserPage> {
  const search = new URLSearchParams()
  if (params.query) search.set("q", params.query)
  if (params.status && params.status !== "all") search.set("status", params.status)
  if (params.limit) search.set("limit", String(params.limit))
  if (params.offset) search.set("offset", String(params.offset))
  const qs = search.toString()
  const res = await api<{ users: BackendAdminUser[]; total: number }>(
    `/auth/admin/users${qs ? `?${qs}` : ""}`,
  )
  return { users: res.users.map(toAdminUser), total: res.total }
}

export async function suspendUser(userId: string): Promise<AdminUser> {
  const res = await api<BackendAdminUser>(`/auth/admin/users/${userId}/suspend`, { method: "POST" })
  return toAdminUser(res)
}

export async function reactivateUser(userId: string): Promise<AdminUser> {
  const res = await api<BackendAdminUser>(`/auth/admin/users/${userId}/reactivate`, {
    method: "POST",
  })
  return toAdminUser(res)
}

export async function getAdminServers(search?: string): Promise<AdminServer[]> {
  const qs = search ? `?search=${encodeURIComponent(search)}` : ""
  const res = await api<BackendAdminServer[]>(`/admin/servers${qs}`)
  return res.map(toAdminServer)
}

export async function suspendServer(serverId: string): Promise<AdminServer> {
  const res = await api<BackendAdminServer>(`/admin/servers/${serverId}/suspend`, { method: "POST" })
  return toAdminServer(res)
}

export async function reactivateServer(serverId: string): Promise<AdminServer> {
  const res = await api<BackendAdminServer>(`/admin/servers/${serverId}/reactivate`, { method: "POST" })
  return toAdminServer(res)
}

export async function deleteServer(serverId: string, confirmationName: string): Promise<void> {
  await api<void>(`/admin/servers/${serverId}`, {
    method: "DELETE",
    body: JSON.stringify({ confirmation_name: confirmationName }),
  })
}

export async function getAdminCapabilities(): Promise<{ canCreateStaff: boolean }> {
  const res = await api<{ can_create_staff: boolean }>("/auth/admin/me")
  return { canCreateStaff: res.can_create_staff }
}

export async function createStaff(data: { name: string; email: string; password: string }): Promise<AdminUser> {
  const res = await api<BackendAdminUser>("/auth/admin/staff", {
    method: "POST",
    body: JSON.stringify(data),
  })
  return toAdminUser(res)
}
