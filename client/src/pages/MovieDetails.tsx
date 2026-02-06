import { useRoute, Link } from "wouter";
import { useMovie } from "@/hooks/use-movies";
import { useShowtimes } from "@/hooks/use-showtimes";
import { Loader2, ArrowLeft, Calendar, Clock, Info, PlayCircle } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function MovieDetails() {
  const [, params] = useRoute("/movie/:id");
  const movieId = params ? parseInt(params.id) : 0;
  
  const { data: movie, isLoading: isMovieLoading } = useMovie(movieId);
  const { data: showtimes, isLoading: isShowtimesLoading } = useShowtimes(movieId);

  if (isMovieLoading || isShowtimesLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!movie) return <div className="text-white text-center pt-20">Movie not found</div>;

  return (
    <div className="min-h-screen bg-background pb-10">
      {/* Hero Header */}
      <div className="relative h-[60vh] lg:h-[70vh]">
        <div className="absolute inset-0">
          <img 
            src={movie.posterUrl} 
            alt={movie.title} 
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-transparent to-transparent" />
        </div>

        <Link href="/" className="absolute top-4 left-4 z-10 p-2 bg-black/40 backdrop-blur rounded-full text-white hover:bg-black/60 transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </Link>

        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 max-w-5xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex flex-wrap gap-2">
              {movie.genre.map(g => (
                <span key={g} className="px-3 py-1 bg-white/10 backdrop-blur rounded-full text-xs font-medium text-white border border-white/10">
                  {g}
                </span>
              ))}
              <span className="px-3 py-1 bg-primary/20 backdrop-blur rounded-full text-xs font-medium text-primary border border-primary/20">
                {movie.rating}
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-display font-black text-white uppercase leading-none tracking-tight">
              {movie.title}
            </h1>

            <div className="flex items-center gap-6 text-sm text-gray-300">
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                {format(new Date(movie.releaseDate), "yyyy")}
              </span>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                {movie.duration} min
              </span>
            </div>

            <p className="text-gray-300 max-w-xl text-sm sm:text-base leading-relaxed line-clamp-3 sm:line-clamp-none">
              {movie.description}
            </p>

            <div className="pt-4 flex gap-4">
              <button className="flex items-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25">
                <PlayCircle className="w-5 h-5" />
                Watch Trailer
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Showtimes */}
      <div className="max-w-5xl mx-auto px-6 mt-8">
        <h3 className="text-xl font-display font-bold text-white mb-6 flex items-center gap-2">
          Select Showtime <Calendar className="w-4 h-4 text-primary" />
        </h3>

        {!showtimes || showtimes.length === 0 ? (
          <div className="p-8 border border-dashed border-white/10 rounded-2xl text-center text-muted-foreground">
            No showtimes available for this movie yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {showtimes.map((showtime: any) => (
              <Link key={showtime.id} href={`/booking/${showtime.id}`}>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="cursor-pointer bg-card border border-white/5 p-4 rounded-xl hover:border-primary/50 transition-colors group"
                >
                  <div className="text-sm text-muted-foreground mb-1">
                    {format(new Date(showtime.startTime), "MMM d")}
                  </div>
                  <div className="text-2xl font-display font-bold text-white mb-1 group-hover:text-primary transition-colors">
                    {format(new Date(showtime.startTime), "HH:mm")}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {showtime.hall?.name || "Main Hall"}
                  </div>
                  <div className="mt-3 text-xs font-bold text-white bg-white/5 px-2 py-1 rounded inline-block">
                    ${(showtime.price / 100).toFixed(2)}
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
