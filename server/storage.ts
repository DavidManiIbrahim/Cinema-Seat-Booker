import { db } from "./db";
import { eq, and, gte, lte } from "drizzle-orm";
import { 
  users, movies, halls, showtimes, seats, bookings, tickets,
  type User, type InsertUser,
  type Movie, type InsertMovie,
  type Hall, type InsertHall,
  type Showtime, type InsertShowtime,
  type Seat, type InsertSeat,
  type Booking, type InsertBooking,
  type Ticket, type InsertTicket,
  type ShowtimeWithMovie,
  type BookingWithDetails
} from "@shared/schema";
import { authStorage } from "./replit_integrations/auth/storage";

export interface IStorage {
  // Auth methods (delegated or extended)
  getUser(id: string): Promise<User | undefined>;
  
  // Movies
  getMovies(): Promise<Movie[]>;
  getMovie(id: number): Promise<Movie | undefined>;
  createMovie(movie: InsertMovie): Promise<Movie>;
  
  // Halls
  getHalls(): Promise<Hall[]>;
  getHall(id: number): Promise<Hall | undefined>;
  createHall(hall: InsertHall): Promise<Hall>;
  
  // Seats
  getSeats(hallId: number): Promise<Seat[]>;
  createSeat(seat: InsertSeat): Promise<Seat>;
  createSeats(seats: InsertSeat[]): Promise<Seat[]>;

  // Showtimes
  getShowtimes(filters?: { movieId?: number; date?: Date }): Promise<ShowtimeWithMovie[]>;
  getShowtime(id: number): Promise<ShowtimeWithMovie | undefined>;
  createShowtime(showtime: InsertShowtime): Promise<Showtime>;
  
  // Bookings & Tickets
  createBooking(booking: InsertBooking, ticketItems: InsertTicket[]): Promise<Booking>;
  getBookingsByUser(userId: string): Promise<BookingWithDetails[]>;
  getBooking(id: number): Promise<BookingWithDetails | undefined>;
  getBookedSeats(showtimeId: number): Promise<number[]>; // returns seatIds
}

export class DatabaseStorage implements IStorage {
  // Auth Delegation
  async getUser(id: string): Promise<User | undefined> {
    return authStorage.getUser(id);
  }

  // Movies
  async getMovies(): Promise<Movie[]> {
    return await db.select().from(movies);
  }

  async getMovie(id: number): Promise<Movie | undefined> {
    const [movie] = await db.select().from(movies).where(eq(movies.id, id));
    return movie;
  }

  async createMovie(movie: InsertMovie): Promise<Movie> {
    const [newMovie] = await db.insert(movies).values(movie).returning();
    return newMovie;
  }

  // Halls
  async getHalls(): Promise<Hall[]> {
    return await db.select().from(halls);
  }

  async getHall(id: number): Promise<Hall | undefined> {
    const [hall] = await db.select().from(halls).where(eq(halls.id, id));
    return hall;
  }

  async createHall(hall: InsertHall): Promise<Hall> {
    const [newHall] = await db.insert(halls).values(hall).returning();
    return newHall;
  }

  // Seats
  async getSeats(hallId: number): Promise<Seat[]> {
    return await db.select().from(seats).where(eq(seats.hallId, hallId));
  }

  async createSeat(seat: InsertSeat): Promise<Seat> {
    const [newSeat] = await db.insert(seats).values(seat).returning();
    return newSeat;
  }

  async createSeats(seatList: InsertSeat[]): Promise<Seat[]> {
    if (seatList.length === 0) return [];
    return await db.insert(seats).values(seatList).returning();
  }

  // Showtimes
  async getShowtimes(filters?: { movieId?: number; date?: Date }): Promise<ShowtimeWithMovie[]> {
    let query = db.select({
      showtime: showtimes,
      movie: movies,
      hall: halls,
    })
    .from(showtimes)
    .innerJoin(movies, eq(showtimes.movieId, movies.id))
    .innerJoin(halls, eq(showtimes.hallId, halls.id));

    const conditions = [];
    if (filters?.movieId) {
      conditions.push(eq(showtimes.movieId, filters.movieId));
    }
    // TODO: Date filtering if precise needs
    
    if (conditions.length > 0) {
      // @ts-ignore
      query = query.where(and(...conditions));
    }

    const results = await query;
    return results.map(r => ({
      ...r.showtime,
      movie: r.movie,
      hall: r.hall,
    }));
  }

  async getShowtime(id: number): Promise<ShowtimeWithMovie | undefined> {
    const result = await db.select({
      showtime: showtimes,
      movie: movies,
      hall: halls,
    })
    .from(showtimes)
    .innerJoin(movies, eq(showtimes.movieId, movies.id))
    .innerJoin(halls, eq(showtimes.hallId, halls.id))
    .where(eq(showtimes.id, id));

    if (result.length === 0) return undefined;
    
    const r = result[0];
    return {
      ...r.showtime,
      movie: r.movie,
      hall: r.hall,
    };
  }

  async createShowtime(showtime: InsertShowtime): Promise<Showtime> {
    const [newShowtime] = await db.insert(showtimes).values(showtime).returning();
    return newShowtime;
  }

  // Bookings
  async createBooking(booking: InsertBooking, ticketItems: InsertTicket[]): Promise<Booking> {
    return await db.transaction(async (tx) => {
      // Create booking
      const [newBooking] = await tx.insert(bookings).values(booking).returning();
      
      // Create tickets
      if (ticketItems.length > 0) {
        await tx.insert(tickets).values(
          ticketItems.map(t => ({ ...t, bookingId: newBooking.id }))
        );
      }
      
      return newBooking;
    });
  }

  async getBookingsByUser(userId: string): Promise<BookingWithDetails[]> {
    const userBookings = await db.query.bookings.findMany({
      where: eq(bookings.userId, userId),
      with: {
        tickets: {
          with: {
            seat: true
          }
        },
        showtime: {
          with: {
            movie: true,
            hall: true
          }
        }
      },
      orderBy: (bookings, { desc }) => [desc(bookings.createdAt)]
    });

    return userBookings as BookingWithDetails[];
  }

  async getBooking(id: number): Promise<BookingWithDetails | undefined> {
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, id),
      with: {
        tickets: {
          with: {
            seat: true
          }
        },
        showtime: {
          with: {
            movie: true,
            hall: true
          }
        }
      }
    });

    return booking as BookingWithDetails | undefined;
  }

  async getBookedSeats(showtimeId: number): Promise<number[]> {
    // Find all confirmed/pending bookings for this showtime
    // Then get all tickets for those bookings
    const result = await db.select({
      seatId: tickets.seatId
    })
    .from(tickets)
    .innerJoin(bookings, eq(tickets.bookingId, bookings.id))
    .where(
      and(
        eq(bookings.showtimeId, showtimeId),
        // Filter by status if needed, e.g. not cancelled
        // For now assume all bookings block seats
      )
    );

    return result.map(r => r.seatId);
  }
}

export const storage = new DatabaseStorage();
