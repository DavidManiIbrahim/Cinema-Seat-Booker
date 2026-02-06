import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateBookingRequest } from "@shared/routes";

// POST /api/bookings
export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateBookingRequest) => {
      const res = await fetch(api.bookings.create.path, {
        method: api.bookings.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create booking");
      }
      return api.bookings.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.bookings.listMy.path] });
      // Invalidate seats to show them as booked
      queryClient.invalidateQueries({ queryKey: [api.showtimes.getSeats.path, variables.showtimeId] });
    },
  });
}

// GET /api/bookings/my
export function useMyBookings() {
  return useQuery({
    queryKey: [api.bookings.listMy.path],
    queryFn: async () => {
      const res = await fetch(api.bookings.listMy.path, { credentials: "include" });
      if (res.status === 401) return null; // Handle unauthorized gracefully
      if (!res.ok) throw new Error("Failed to fetch bookings");
      return api.bookings.listMy.responses[200].parse(await res.json());
    },
  });
}

// GET /api/bookings/:id
export function useBooking(id: number) {
  return useQuery({
    queryKey: [api.bookings.get.path, id],
    enabled: !!id,
    queryFn: async () => {
      const url = buildUrl(api.bookings.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch booking");
      return api.bookings.get.responses[200].parse(await res.json());
    },
  });
}
