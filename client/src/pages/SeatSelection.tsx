import { useState, useMemo } from "react";
import { useRoute, useLocation } from "wouter";
import { useShowtime, useShowtimeSeats } from "@/hooks/use-showtimes";
import { useCreateBooking } from "@/hooks/use-bookings";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, ArrowLeft, Armchair } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function SeatSelection() {
  const [, params] = useRoute("/booking/:id");
  const [, setLocation] = useLocation();
  const showtimeId = params ? parseInt(params.id) : 0;
  
  const { user } = useAuth();
  const { toast } = useToast();
  
  const { data: showtime, isLoading: isShowtimeLoading } = useShowtime(showtimeId);
  const { data: seats, isLoading: isSeatsLoading } = useShowtimeSeats(showtimeId);
  const createBooking = useCreateBooking();

  const [selectedSeatIds, setSelectedSeatIds] = useState<number[]>([]);

  const handleSeatClick = (seat: any) => {
    if (seat.isBooked || seat.isLocked) return;

    setSelectedSeatIds(prev => {
      if (prev.includes(seat.id)) {
        return prev.filter(id => id !== seat.id);
      } else {
        if (prev.length >= 8) {
          toast({
            title: "Max seats reached",
            description: "You can only select up to 8 seats.",
            variant: "destructive"
          });
          return prev;
        }
        return [...prev, seat.id];
      }
    });
  };

  const handleCheckout = async () => {
    if (!user) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to book tickets.",
        variant: "destructive"
      });
      setTimeout(() => window.location.href = "/api/login", 1000);
      return;
    }

    try {
      const booking = await createBooking.mutateAsync({
        showtimeId,
        seatIds: selectedSeatIds
      });
      setLocation(`/confirmation/${booking.id}`);
    } catch (error) {
      toast({
        title: "Booking failed",
        description: (error as Error).message,
        variant: "destructive"
      });
    }
  };

  // Group seats by row
  const seatsByRow = useMemo(() => {
    if (!seats) return {};
    const rows: Record<string, any[]> = {};
    seats.forEach((seat: any) => {
      if (!rows[seat.rowLabel]) rows[seat.rowLabel] = [];
      rows[seat.rowLabel].push(seat);
    });
    // Sort seats in each row
    Object.keys(rows).forEach(key => {
      rows[key].sort((a, b) => a.seatNumber - b.seatNumber);
    });
    return rows;
  }, [seats]);

  const rows = Object.keys(seatsByRow).sort();

  if (isShowtimeLoading || isSeatsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!showtime) return <div>Showtime not found</div>;

  const totalPrice = (showtime.price * selectedSeatIds.length) / 100;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-white/10">
        <button onClick={() => history.back()} className="p-2 -ml-2 text-white hover:text-primary transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="text-center">
          <h2 className="text-white font-display font-bold text-lg">{showtime.movie.title}</h2>
          <p className="text-muted-foreground text-xs">
            {format(new Date(showtime.startTime), "EEE, MMM d • HH:mm")}
          </p>
        </div>
        <div className="w-8" /> {/* Spacer */}
      </header>

      {/* Screen */}
      <div className="flex-1 overflow-y-auto px-4 py-8">
        <div className="mb-10 relative">
          <div className="h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent w-full rounded-full blur-[2px]" />
          <div className="h-8 bg-gradient-to-b from-primary/10 to-transparent w-full transform perspective-[500px] rotate-x-12 origin-top" />
          <p className="text-center text-xs text-muted-foreground mt-2 uppercase tracking-widest">Screen</p>
        </div>

        {/* Seat Map */}
        <div className="flex flex-col gap-3 items-center mx-auto max-w-3xl">
          {rows.map(rowLabel => (
            <div key={rowLabel} className="flex gap-2 items-center">
              <span className="w-4 text-xs text-muted-foreground font-medium text-center">{rowLabel}</span>
              <div className="flex gap-1.5 sm:gap-3">
                {seatsByRow[rowLabel].map((seat: any) => {
                  const isSelected = selectedSeatIds.includes(seat.id);
                  const isBooked = seat.isBooked;
                  
                  return (
                    <motion.button
                      key={seat.id}
                      whileTap={{ scale: 0.9 }}
                      disabled={isBooked}
                      onClick={() => handleSeatClick(seat)}
                      className={cn(
                        "w-7 h-7 sm:w-9 sm:h-9 rounded-t-lg rounded-b-sm flex items-center justify-center text-[10px] font-bold transition-all duration-200 relative",
                        isBooked 
                          ? "bg-white/5 text-white/20 cursor-not-allowed" 
                          : isSelected
                            ? "bg-primary text-white shadow-[0_0_15px_rgba(229,9,20,0.5)]"
                            : "bg-white/20 text-white/60 hover:bg-white/40 hover:text-white"
                      )}
                    >
                      <Armchair className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2.5} />
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-12 flex justify-center gap-6 text-xs text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-white/20" /> Available
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-primary shadow-[0_0_10px_rgba(229,9,20,0.5)]" /> Selected
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-white/5" /> Booked
          </div>
        </div>
      </div>

      {/* Floating Action Bar */}
      <AnimatePresence>
        {selectedSeatIds.length > 0 && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-0 left-0 right-0 p-6 bg-card border-t border-white/10 z-20 pb-safe"
          >
            <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
              <div>
                <p className="text-muted-foreground text-xs mb-1">Total Price</p>
                <p className="text-2xl font-display font-bold text-white">${totalPrice.toFixed(2)}</p>
                <p className="text-xs text-primary">{selectedSeatIds.length} seats selected</p>
              </div>
              <button
                onClick={handleCheckout}
                disabled={createBooking.isPending}
                className="flex-1 max-w-sm h-12 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
              >
                {createBooking.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                ) : (
                  "Confirm Booking"
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
