import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

// GET /api/showtimes
export function useShowtimes(movieId?: number, date?: string) {
  return useQuery({
    queryKey: [api.showtimes.list.path, { movieId, date }],
    enabled: !!movieId,
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      if (movieId) queryParams.set("movieId", movieId.toString());
      if (date) queryParams.set("date", date);

      const res = await fetch(`${api.showtimes.list.path}?${queryParams.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch showtimes");
      return api.showtimes.list.responses[200].parse(await res.json());
    },
  });
}

// GET /api/showtimes/:id
export function useShowtime(id: number) {
  return useQuery({
    queryKey: [api.showtimes.get.path, id],
    enabled: !!id,
    queryFn: async () => {
      const url = buildUrl(api.showtimes.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch showtime details");
      return api.showtimes.get.responses[200].parse(await res.json());
    },
  });
}

// GET /api/showtimes/:id/seats
export function useShowtimeSeats(id: number) {
  return useQuery({
    queryKey: [api.showtimes.getSeats.path, id],
    enabled: !!id,
    refetchInterval: 5000, // Poll every 5s for real-time seat status
    queryFn: async () => {
      const url = buildUrl(api.showtimes.getSeats.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch seats");
      return api.showtimes.getSeats.responses[200].parse(await res.json());
    },
  });
}
