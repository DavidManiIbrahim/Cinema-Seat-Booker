import { z } from 'zod';
import { 
  insertMovieSchema, 
  insertShowtimeSchema, 
  movies, 
  showtimes, 
  seats, 
  bookings 
} from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  movies: {
    list: {
      method: 'GET' as const,
      path: '/api/movies',
      responses: {
        200: z.array(z.custom<typeof movies.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/movies/:id',
      responses: {
        200: z.custom<typeof movies.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    // Admin routes
    create: {
      method: 'POST' as const,
      path: '/api/movies',
      input: insertMovieSchema,
      responses: {
        201: z.custom<typeof movies.$inferSelect>(),
        400: errorSchemas.validation,
      },
    }
  },
  showtimes: {
    list: {
      method: 'GET' as const,
      path: '/api/showtimes',
      input: z.object({
        movieId: z.string().optional(),
        date: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.any()), // Type: ShowtimeWithMovie[]
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/showtimes/:id',
      responses: {
        200: z.any(), // Type: ShowtimeWithMovie
        404: errorSchemas.notFound,
      },
    },
    getSeats: {
      method: 'GET' as const,
      path: '/api/showtimes/:id/seats',
      responses: {
        200: z.array(z.any()), // Type: SeatWithStatus[]
        404: errorSchemas.notFound,
      },
    }
  },
  bookings: {
    create: {
      method: 'POST' as const,
      path: '/api/bookings',
      input: z.object({
        showtimeId: z.number(),
        seatIds: z.array(z.number()),
      }),
      responses: {
        201: z.any(), // Type: BookingWithDetails
        400: errorSchemas.validation,
      },
    },
    listMy: {
      method: 'GET' as const,
      path: '/api/bookings/my',
      responses: {
        200: z.array(z.any()), // Type: BookingWithDetails[]
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/bookings/:id',
      responses: {
        200: z.any(), // Type: BookingWithDetails
        404: errorSchemas.notFound,
      },
    }
  }
};

// ============================================
// REQUIRED: buildUrl helper
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
