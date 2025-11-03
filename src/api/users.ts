import { api } from "./client";

export interface UserProfile {
  id: number;
  name?: string;
  email?: string;
}

export async function getMe(): Promise<UserProfile> {
  const res = await api.get("/api/v1/users/me");
  return res.data;
}

export async function updateMe(
  payload: Partial<UserProfile> & { password?: string; currentPassword?: string }
): Promise<UserProfile> {
  const res = await api.put("/api/v1/users/me", payload);
  return res.data;
}

export async function deleteMe(): Promise<void> {
  await api.delete("/api/v1/users/me");
}

export default {
  getMe,
  updateMe,
  deleteMe,
};
