import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../auth/AuthProvider";
import { apiFetch } from "../lib/api";
import type { AppUser } from "../types";

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { setAppUser } = useAuth();
  return useMutation({
    mutationFn: (fields: Partial<Pick<AppUser, "firstname" | "lastname" | "newsletterEnabled">>) =>
      apiFetch<AppUser>("/me", { method: "PATCH", body: JSON.stringify(fields) }),
    onSuccess: (updatedUser) => {
      setAppUser(updatedUser);
      queryClient.invalidateQueries();
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (input: { oldPassword: string; newPassword: string }) =>
      apiFetch<void>("/me/password", { method: "POST", body: JSON.stringify(input) }),
  });
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: (password?: string) =>
      apiFetch<void>("/me", { method: "DELETE", body: JSON.stringify({ password }) }),
  });
}
