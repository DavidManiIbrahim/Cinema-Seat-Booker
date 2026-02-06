import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import { InsertSeat, Ticket } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // === SEED DATA ===
  await seedDatabase();

  // === MOVIES ===
  app.get(api.movies.list.path, async (req, res) => {
    const movies = await storage.getMovies();
    res.json(movies);
  });

  app.get(api.movies.get.path, async (req, res) => {
    const movie = await storage.getMovie(Number(req.params.id));
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }
    res.json(movie);
  });

  // === SHOWTIMES ===
  app.get(api.showtimes.list.path, async (req, res) => {
    const movieId = req.query.movieId ? Number(req.query.movieId) : undefined;
    const date = req.query.date ? new Date(String(req.query.date)) : undefined;
    
    const showtimes = await storage.getShowtimes({ movieId, date });
    res.json(showtimes);
  });

  app.get(api.showtimes.get.path, async (req, res) => {
    const showtime = await storage.getShowtime(Number(req.params.id));
    if (!showtime) {
      return res.status(404).json({ message: 'Showtime not found' });
    }
    res.json(showtime);
  });

  app.get(api.showtimes.getSeats.path, async (req, res) => {
    const showtimeId = Number(req.params.id);
    const showtime = await storage.getShowtime(showtimeId);
    if (!showtime) {
      return res.status(404).json({ message: 'Showtime not found' });
    }

    const seats = await storage.getSeats(showtime.hallId);
    const bookedSeatIds = await storage.getBookedSeats(showtimeId);
    const bookedSet = new Set(bookedSeatIds);

    const seatsWithStatus = seats.map(seat => ({
      ...seat,
      isBooked: bookedSet.has(seat.id),
      isLocked: false // Implement locking logic if needed
    }));

    res.json(seatsWithStatus);
  });

  // === BOOKINGS ===
  app.post(api.bookings.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.bookings.create.input.parse(req.body);
      const userId = req.user.claims.sub;
      
      const showtime = await storage.getShowtime(input.showtimeId);
      if (!showtime) {
        return res.status(404).json({ message: 'Showtime not found' });
      }

      // Verify seats are not booked
      const bookedSeatIds = await storage.getBookedSeats(input.showtimeId);
      const isAnySeatBooked = input.seatIds.some(id => bookedSeatIds.includes(id));
      
      if (isAnySeatBooked) {
        return res.status(400).json({ message: 'One or more selected seats are already booked' });
      }

      // Get seats to calculate price
      const allSeats = await storage.getSeats(showtime.hallId);
      const selectedSeats = allSeats.filter(s => input.seatIds.includes(s.id));
      
      let totalAmount = 0;
      const ticketItems = selectedSeats.map(seat => {
        const price = showtime.price + seat.priceModifier;
        totalAmount += price;
        return {
          seatId: seat.id,
          price: price,
          // bookingId will be added by storage
        };
      });

      const bookingRef = `BK-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`;

      const booking = await storage.createBooking({
        userId,
        showtimeId: input.showtimeId,
        totalAmount,
        status: 'confirmed', // Mock payment success
        bookingRef,
      }, ticketItems as any); // Casting because bookingId is missing but handled in storage

      res.status(201).json(booking);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error(err);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get(api.bookings.listMy.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const bookings = await storage.getBookingsByUser(userId);
    res.json(bookings);
  });

  return httpServer;
}

// === SEEDING ===
async function seedDatabase() {
  const existingMovies = await storage.getMovies();
  if (existingMovies.length > 0) return;

  console.log("Seeding database...");

  // Create Halls
  const hall1 = await storage.createHall({
    name: "IMAX Hall 1",
    totalSeats: 60,
    rows: 6,
    cols: 10
  });

  // Create Seats for Hall 1
  const seats: InsertSeat[] = [];
  const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
  for (let r = 0; r < rows.length; r++) {
    for (let c = 1; c <= 10; c++) {
      seats.push({
        hallId: hall1.id,
        rowLabel: rows[r],
        seatNumber: c,
        type: r >= 4 ? 'vip' : 'standard',
        priceModifier: r >= 4 ? 200 : 0 // +$2 for VIP
      });
    }
  }
  await storage.createSeats(seats);

  // Create Movies
  const movie1 = await storage.createMovie({
    title: "Dune: Part Two",
    description: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.",
    posterUrl: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=1000&auto=format&fit=crop", // Placeholder
    backdropUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1000&auto=format&fit=crop",
    duration: 166,
    genre: ["Sci-Fi", "Adventure"],
    rating: "PG-13",
    releaseDate: new Date("2024-03-01"),
  });

  const movie2 = await storage.createMovie({
    title: "Civil War",
    description: "A journey across a dystopian future America, following a team of military-embedded journalists as they race against time to reach DC before rebel factions descend upon the White House.",
    posterUrl: "https://images.unsplash.com/photo-1533929736472-594e69d34d60?q=80&w=1000&auto=format&fit=crop",
    backdropUrl: "https://images.unsplash.com/photo-1478720568477-152d9b164e63?q=80&w=1000&auto=format&fit=crop",
    duration: 109,
    genre: ["Action", "Thriller"],
    rating: "R",
    releaseDate: new Date("2024-04-12"),
  });

  // Create Showtimes
  const today = new Date();
  today.setHours(14, 0, 0, 0); // 2 PM
  
  await storage.createShowtime({
    movieId: movie1.id,
    hallId: hall1.id,
    startTime: today,
    price: 1500 // $15.00
  });

  const tonight = new Date();
  tonight.setHours(19, 0, 0, 0); // 7 PM
  
  await storage.createShowtime({
    movieId: movie2.id,
    hallId: hall1.id,
    startTime: tonight,
    price: 1500
  });

  console.log("Seeding complete!");
}
