import { Link } from "wouter";
import { motion } from "framer-motion";
import { Star, Clock } from "lucide-react";
import type { Movie } from "@shared/schema";

interface MovieCardProps {
  movie: Movie;
  featured?: boolean;
}

export function MovieCard({ movie, featured = false }: MovieCardProps) {
  if (featured) {
    return (
      <Link href={`/movie/${movie.id}`} className="block w-full cursor-pointer group">
        <motion.div
          whileTap={{ scale: 0.98 }}
          className="relative aspect-[2/3] sm:aspect-[16/9] overflow-hidden rounded-2xl shadow-lg border border-white/5"
        >
          <img
            src={movie.backdropUrl || movie.posterUrl}
            alt={movie.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent flex flex-col justify-end p-6">
            <span className="inline-block px-2 py-1 bg-primary text-white text-xs font-bold rounded-md w-fit mb-2">
              NOW SHOWING
            </span>
            <h3 className="text-3xl font-display font-black text-white mb-1 uppercase tracking-tight leading-none">
              {movie.title}
            </h3>
            <div className="flex items-center gap-3 text-sm text-gray-300">
              <span className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                {movie.rating}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {movie.duration}m
              </span>
              <span>•</span>
              <span className="truncate max-w-[150px]">{movie.genre.join(", ")}</span>
            </div>
          </div>
        </motion.div>
      </Link>
    );
  }

  return (
    <Link href={`/movie/${movie.id}`} className="block w-full cursor-pointer group">
      <motion.div whileTap={{ scale: 0.95 }} className="space-y-3">
        <div className="relative aspect-[2/3] overflow-hidden rounded-xl shadow-md border border-white/5 bg-secondary">
          <img
            src={movie.posterUrl}
            alt={movie.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            loading="lazy"
          />
          <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-xs font-bold text-white flex items-center gap-1">
            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
            {movie.rating}
          </div>
        </div>
        <div>
          <h4 className="font-display font-bold text-lg text-white leading-tight truncate">
            {movie.title}
          </h4>
          <p className="text-sm text-muted-foreground">{movie.genre[0]}</p>
        </div>
      </motion.div>
    </Link>
  );
}
