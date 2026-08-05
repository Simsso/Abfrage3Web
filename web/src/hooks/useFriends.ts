import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import type { AddFriendResultCode, AppUser, Friend } from "../types";

const addedKey = ["friends", "added"] as const;
const addedByKey = ["friends", "added-by"] as const;

export function useAddedFriends() {
  return useQuery({ queryKey: addedKey, queryFn: () => apiFetch<Friend[]>("/friends/added") });
}

export function useFriendsWhoAddedYou() {
  return useQuery({
    queryKey: addedByKey,
    queryFn: () => apiFetch<Friend[]>("/friends/added-by"),
  });
}

export function useAddFriend() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (email: string) =>
      apiFetch<{ code: AddFriendResultCode; user?: AppUser }>("/friends", {
        method: "POST",
        body: JSON.stringify({ email }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: addedKey });
      queryClient.invalidateQueries({ queryKey: addedByKey });
    },
  });
}

export function useRemoveFriend() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => apiFetch(`/friends/${userId}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: addedKey }),
  });
}
