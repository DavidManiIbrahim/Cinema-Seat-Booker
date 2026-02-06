import { useMyBookings } from "@/hooks/use-bookings";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { Loader2, Ticket, Calendar, Clock, MapPin } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function MyTickets() {
  const { data: bookings, isLoading } = useMyBookings();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Handle case where user isn't logged in (returns null)
  if (bookings === null) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center p-6">
        <Ticket className="w-16 h-16 text-muted-foreground mb-4 opacity-20" />
        <h2 className="text-xl font-bold text-white mb-2">Sign in to view tickets</h2>
        <p className="text-muted-foreground text-sm mb-6 max-w-xs">
          Access your booking history and digital tickets by signing in.
        </p>
        <a 
          href="/api/login"
          className="px-8 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/25 hover:bg-primary/90 transition-colors"
        >
          Sign In
        </a>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <Header title="My Tickets" />

      <main className="pt-20 px-4 max-w-lg mx-auto space-y-4">
        {bookings.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <Ticket className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-white font-bold text-lg mb-2">No tickets yet</h3>
            <p className="text-muted-foreground text-sm mb-6">Go watch a movie!</p>
            <Link href="/">
              <span className="text-primary font-bold text-sm hover:underline cursor-pointer">Browse Movies</span>
            </Link>
          </div>
        ) : (
          bookings.map((booking: any) => {
            const isPast = new Date(booking.showtime.startTime) < new Date();
            
            return (
              <Link key={booking.id} href={`/confirmation/${booking.id}`}>
                <div className={cn(
                  "bg-card rounded-2xl overflow-hidden border transition-all duration-300 group hover:scale-[1.02]",
                  isPast ? "border-white/5 opacity-60 grayscale-[0.5]" : "border-white/10 hover:border-primary/50 shadow-lg"
                )}>
                  <div className="flex h-32">
                    {/* Poster */}
                    <div className="w-24 h-full flex-shrink-0">
                      <img 
                        src={booking.showtime.movie.posterUrl} 
                        alt="Poster" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    {/* Info */}
                    <div className="flex-1 p-4 flex flex-col justify-between relative overflow-hidden">
                      <div className="absolute right-0 top-0 p-2 opacity-5">
                         <Ticket className="w-24 h-24" />
                      </div>
                      
                      <div>
                        <h3 className="text-white font-bold font-display line-clamp-1">{booking.showtime.movie.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1">Ref: {booking.bookingRef}</p>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-gray-300 mt-2">
                        <span className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded">
                          <Calendar className="w-3 h-3 text-primary" />
                          {format(new Date(booking.showtime.startTime), "MMM d")}
                        </span>
                        <span className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded">
                          <Clock className="w-3 h-3 text-primary" />
                          {format(new Date(booking.showtime.startTime), "HH:mm")}
                        </span>
                      </div>
                    </div>
                    
                    {/* Stub Divider */}
                    <div className="w-8 h-full relative flex flex-col justify-between items-center py-2">
                      <div className="w-4 h-4 rounded-full bg-background -mt-4" />
                      <div className="h-full border-l-2 border-dashed border-white/10" />
                      <div className="w-4 h-4 rounded-full bg-background -mb-4" />
                    </div>

                    {/* Seat Count */}
                    <div className="w-16 flex flex-col items-center justify-center bg-white/5 text-center">
                      <span className="text-2xl font-display font-bold text-white">{booking.tickets.length}</span>
                      <span className="text-[10px] uppercase text-muted-foreground">Seats</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </main>

      <BottomNav />
    </div>
  );
}
