import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  BusinessMetrics,
  DailyTotal,
  PaginatedUsers,
  RevenueEntry,
  RevenueSummary,
  User,
  UserStatus,
} from "../types";

function useBackendActor() {
  return useActor(createActor);
}

export function useRevenueSummary() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<RevenueSummary>({
    queryKey: ["revenueSummary"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as { getRevenueSummary: () => Promise<RevenueSummary> }
      ).getRevenueSummary();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

export function useDailyRevenueTotals() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<DailyTotal[]>({
    queryKey: ["dailyRevenueTotals"],
    queryFn: async () => {
      if (!actor) return [];
      return (
        actor as unknown as {
          getDailyRevenueTotals: () => Promise<DailyTotal[]>;
        }
      ).getDailyRevenueTotals();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 60_000,
  });
}

export function useTopTransactions() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<RevenueEntry[]>({
    queryKey: ["topTransactions"],
    queryFn: async () => {
      if (!actor) return [];
      return (
        actor as unknown as {
          getTopTransactions: () => Promise<RevenueEntry[]>;
        }
      ).getTopTransactions();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

export function useBusinessMetrics() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<BusinessMetrics>({
    queryKey: ["businessMetrics"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          getBusinessMetrics: () => Promise<BusinessMetrics>;
        }
      ).getBusinessMetrics();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

export function useListUsers(
  offset: bigint,
  limit: bigint,
  filterStatus: [] | [UserStatus],
  search: [] | [string],
) {
  const { actor, isFetching } = useBackendActor();
  return useQuery<PaginatedUsers>({
    queryKey: [
      "listUsers",
      offset.toString(),
      limit.toString(),
      filterStatus,
      search,
    ],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          listUsers: (
            o: bigint,
            l: bigint,
            f: [] | [UserStatus],
            s: [] | [string],
          ) => Promise<PaginatedUsers>;
        }
      ).listUsers(offset, limit, filterStatus, search);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateUser() {
  const { actor } = useBackendActor();
  const queryClient = useQueryClient();
  return useMutation<User, Error, { name: string; email: string }>({
    mutationFn: async ({ name, email }) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          createUser: (n: string, e: string) => Promise<User>;
        }
      ).createUser(name, email);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listUsers"] });
      queryClient.invalidateQueries({ queryKey: ["businessMetrics"] });
    },
  });
}

export function useUpdateUser() {
  const { actor } = useBackendActor();
  const queryClient = useQueryClient();
  return useMutation<
    boolean,
    Error,
    { id: bigint; name: string; email: string; status: UserStatus }
  >({
    mutationFn: async ({ id, name, email, status }) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          updateUser: (
            id: bigint,
            n: string,
            e: string,
            s: UserStatus,
          ) => Promise<boolean>;
        }
      ).updateUser(id, name, email, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listUsers"] });
    },
  });
}

export function useDeleteUser() {
  const { actor } = useBackendActor();
  const queryClient = useQueryClient();
  return useMutation<boolean, Error, bigint>({
    mutationFn: async (id) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as { deleteUser: (id: bigint) => Promise<boolean> }
      ).deleteUser(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listUsers"] });
      queryClient.invalidateQueries({ queryKey: ["businessMetrics"] });
    },
  });
}
