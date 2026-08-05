import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import type { DashboardData } from "../types";

export function useDashboard() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: () => apiFetch<DashboardData>("/dashboard"),
  });
}
