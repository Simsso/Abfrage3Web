import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import type { Word, WordList, WordListWithWords } from "../types";

const listsKey = ["lists"] as const;
const listKey = (listId: string) => ["lists", listId] as const;

export function useLists() {
  return useQuery({
    queryKey: listsKey,
    queryFn: () => apiFetch<WordList[]>("/lists"),
  });
}

export function useList(listId: string) {
  return useQuery({
    queryKey: listKey(listId),
    queryFn: () => apiFetch<WordListWithWords>(`/lists/${listId}`),
    enabled: !!listId,
  });
}

export function useCreateList() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) =>
      apiFetch<WordList>("/lists", { method: "POST", body: JSON.stringify({ name }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listsKey }),
  });
}

export function useRenameList(listId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) =>
      apiFetch<WordList>(`/lists/${listId}`, { method: "PATCH", body: JSON.stringify({ name }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: listsKey });
      queryClient.invalidateQueries({ queryKey: listKey(listId) });
    },
  });
}

export function useSetListLanguages(listId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { language1: string; language2: string }) =>
      apiFetch<WordList>(`/lists/${listId}`, { method: "PATCH", body: JSON.stringify(input) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listKey(listId) }),
  });
}

export function useDeleteList() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (listId: string) => apiFetch(`/lists/${listId}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listsKey }),
  });
}

interface WordInput {
  language1: string;
  language2: string;
  comment?: string;
}

export function useAddWord(listId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: WordInput) =>
      apiFetch<Word>(`/lists/${listId}/words`, { method: "POST", body: JSON.stringify(input) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listKey(listId) }),
  });
}

export function useUpdateWord(listId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ wordId, ...input }: WordInput & { wordId: string }) =>
      apiFetch<void>(`/lists/${listId}/words/${wordId}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listKey(listId) }),
  });
}

export function useRemoveWord(listId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (wordId: string) =>
      apiFetch<void>(`/lists/${listId}/words/${wordId}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listKey(listId) }),
  });
}
