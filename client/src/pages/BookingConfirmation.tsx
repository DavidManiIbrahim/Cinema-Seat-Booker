import { useRoute, Link } from "wouter";
import { useBooking } from "@/hooks/use-bookings";
import { Loader2, CheckCircle2, Home, Download } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function BookingConfirmation() {
  const [, params] = useRoute("/confirmation/:id");
  const bookingId = params ? parseInt(params.id) : 0;
  
  const { data: booking, isLoading } = useBooking(bookingId);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!booking) return <div>Booking not found</div>;

  return (
    <div className="min-h-screen bg-background p-6 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", duration: 0.6 }}
        className="w-full max-w-md bg-card border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative z-10"
      >
        {/* Ticket Header */}
        <div className="bg-primary p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
            className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg"
          >
            <CheckCircle2 className="w-8 h-8 text-primary" />
          </motion.div>
          <h1 className="text-2xl font-display font-black text-white uppercase">Booking Confirmed!</h1>
          <p className="text-white/80 text-sm mt-1">Your tickets are ready</p>
        </div>

        {/* Ticket Body */}
        <div className="p-8 space-y-6">
          <div className="text-center">
            <h2 className="text-xl font-bold text-white mb-2">{booking.showtime.movie.title}</h2>
            <p className="text-muted-foreground text-sm">
              {format(new Date(booking.showtime.startTime), "EEEE, MMMM do yyyy")} <br />
              {format(new Date(booking.showtime.startTime), "h:mm a")}
            </p>
          </div>

          <div className="flex justify-between items-center py-4 border-y border-dashed border-white/10">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Hall</p>
              <p className="text-white font-bold">{booking.showtime.hall.name}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Seats</p>
              <p className="text-white font-bold">
                {booking.tickets.map((t: any) => `${t.seat.rowLabel}${t.seat.seatNumber}`).join(", ")}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4">
            <div className="p-4 bg-white rounded-xl">
              <QRCodeSVG value={booking.bookingRef} size={120} />
            </div>
            <p className="text-xs font-mono text-muted-foreground tracking-widest">{booking.bookingRef}</p>
          </div>
        </div>

        {/* Ticket Footer */}
        <div className="p-4 bg-secondary/50 border-t border-white/5 flex gap-2">
          <Link href="/">
            <button className="flex-1 py-3 rounded-xl bg-white/5 text-white text-sm font-bold hover:bg-white/10 transition-colors flex items-center justify-center gap-2">
              <Home className="w-4 h-4" /> Home
            </button>
          </Link>
          <button className="flex-1 py-3 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-primary/20">
            <Download className="w-4 h-4" /> Save Ticket
          </button>
        </div>
      </motion.div>
    </div>
  );
}
