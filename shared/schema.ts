import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

// Export auth models so they are available
export * from "./models/auth";

// === TABLE DEFINITIONS ===

export const movies = pgTable("movies", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  posterUrl: text("poster_url").notNull(), // URL to image
  backdropUrl: text("backdrop_url").notNull(), // URL to large image
  duration: integer("duration").notNull(), // in minutes
  genre: text("genre").array().notNull(),
  rating: text("rating").notNull(), // PG-13, R, etc.
  releaseDate: timestamp("release_date").notNull(),
});

export const halls = pgTable("halls", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  totalSeats: integer("total_seats").notNull(),
  rows: integer("rows").notNull(),
  cols: integer("cols").notNull(),
});

export const showtimes = pgTable("showtimes", {
  id: serial("id").primaryKey(),
  movieId: integer("movie_id").notNull().references(() => movies.id),
  hallId: integer("hall_id").notNull().references(() => halls.id),
  startTime: timestamp("start_time").notNull(),
  price: integer("price").notNull(), // in cents
});

export const seats = pgTable("seats", {
  id: serial("id").primaryKey(),
  hallId: integer("hall_id").notNull().references(() => halls.id),
  rowLabel: text("row_label").notNull(), // A, B, C...
  seatNumber: integer("seat_number").notNull(), // 1, 2, 3...
  type: text("type").notNull().default("standard"), // standard, vip
  priceModifier: integer("price_modifier").notNull().default(0), // +cents
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // REFERENCES users(id) via manual join if needed, or loosely coupled
  showtimeId: integer("showtime_id").notNull().references(() => showtimes.id),
  totalAmount: integer("total_amount").notNull(),
  status: text("status").notNull().default("pending"), // pending, confirmed, cancelled
  bookingRef: text("booking_ref").notNull().unique(), // for QR code
  createdAt: timestamp("created_at").defaultNow(),
});

export const tickets = pgTable("tickets", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").notNull().references(() => bookings.id),
  seatId: integer("seat_id").notNull().references(() => seats.id),
  price: integer("price").notNull(),
});

// === RELATIONS ===

export const moviesRelations = relations(movies, ({ many }) => ({
  showtimes: many(showtimes),
}));

export const hallsRelations = relations(halls, ({ many }) => ({
  showtimes: many(showtimes),
  seats: many(seats),
}));

export const showtimesRelations = relations(showtimes, ({ one, many }) => ({
  movie: one(movies, {
    fields: [showtimes.movieId],
    references: [movies.id],
  }),
  hall: one(halls, {
    fields: [showtimes.hallId],
    references: [halls.id],
  }),
  bookings: many(bookings),
}));

export const seatsRelations = relations(seats, ({ one }) => ({
  hall: one(halls, {
    fields: [seats.hallId],
    references: [halls.id],
  }),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  showtime: one(showtimes, {
    fields: [bookings.showtimeId],
    references: [showtimes.id],
  }),
  tickets: many(tickets),
}));

export const ticketsRelations = relations(tickets, ({ one }) => ({
  booking: one(bookings, {
    fields: [tickets.bookingId],
    references: [bookings.id],
  }),
  seat: one(seats, {
    fields: [tickets.seatId],
    references: [seats.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertMovieSchema = createInsertSchema(movies).omit({ id: true });
export const insertHallSchema = createInsertSchema(halls).omit({ id: true });
export const insertShowtimeSchema = createInsertSchema(showtimes).omit({ id: true });
export const insertSeatSchema = createInsertSchema(seats).omit({ id: true });
export const insertBookingSchema = createInsertSchema(bookings).omit({ id: true, createdAt: true, bookingRef: true });
export const insertTicketSchema = createInsertSchema(tickets).omit({ id: true });

// === TYPES ===

export type Movie = typeof movies.$inferSelect;
export type InsertMovie = z.infer<typeof insertMovieSchema>;

export type Hall = typeof halls.$inferSelect;
export type InsertHall = z.infer<typeof insertHallSchema>;

export type Showtime = typeof showtimes.$inferSelect;
export type InsertShowtime = z.infer<typeof insertShowtimeSchema>;

export type Seat = typeof seats.$inferSelect;
export type InsertSeat = z.infer<typeof insertSeatSchema>;

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;

export type Ticket = typeof tickets.$inferSelect;
export type InsertTicket = z.infer<typeof insertTicketSchema>;

// API TYPES

// Extended types for responses
export type ShowtimeWithMovie = Showtime & { movie: Movie; hall: Hall };
export type SeatWithStatus = Seat & { isBooked: boolean; isLocked: boolean };
export type BookingWithDetails = Booking & { showtime: ShowtimeWithMovie; tickets: (Ticket & { seat: Seat })[] };

export type CreateBookingRequest = {
  showtimeId: number;
  seatIds: number[];
};
