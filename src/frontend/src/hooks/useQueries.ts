import { useQuery } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function useStreak() {
  const { actor, isFetching } = useActor();
  return useQuery<number>({
    queryKey: ["streak"],
    queryFn: async () => {
      if (!actor) return 0;
      const streak = await actor.getCurrentStreak();
      return Number(streak);
    },
    enabled: !!actor && !isFetching,
    staleTime: 60_000,
  });
}

export function useWeeklyProgress() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["weeklyProgress"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getWeeklyProgress();
    },
    enabled: !!actor && !isFetching,
    staleTime: 60_000,
  });
}

export function useUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
    staleTime: 300_000,
  });
}
