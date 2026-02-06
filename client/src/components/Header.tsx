import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { User, LogIn } from "lucide-react";

export function Header({ title, backTo }: { title?: string; backTo?: string }) {
  const { user } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-16 bg-gradient-to-b from-black/90 to-transparent backdrop-blur-sm pointer-events-none">
      <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between pointer-events-auto">
        {title ? (
          <h1 className="text-xl font-display font-bold text-white tracking-wide">{title}</h1>
        ) : (
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-display font-black text-lg">
              C
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-white">
              CINE<span className="text-primary">MA</span>
            </span>
          </Link>
        )}

        <div className="flex items-center gap-3">
          {user ? (
            <Link href="/profile">
              <div className="w-9 h-9 rounded-full overflow-hidden border border-white/10 hover:border-primary transition-colors">
                {user.profileImageUrl ? (
                  <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-secondary flex items-center justify-center text-white">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            </Link>
          ) : (
            <a 
              href="/api/login"
              className="text-xs font-bold bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-full transition-colors flex items-center gap-1"
            >
              <LogIn className="w-3 h-3" />
              Sign In
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
