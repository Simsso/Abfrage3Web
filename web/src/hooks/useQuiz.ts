import { useMutation, useQuery } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import type { AnswerUpload, QuizList } from "../types";

export function useQuizData() {
  return useQuery({
    queryKey: ["quiz-data"],
    queryFn: () => apiFetch<QuizList[]>("/quiz/data"),
  });
}

export function useUploadAnswers() {
  return useMutation({
    mutationFn: (answers: AnswerUpload[]) =>
      apiFetch<{ count: number }>("/quiz/answers", {
        method: "POST",
        body: JSON.stringify({ answers }),
      }),
  });
}
