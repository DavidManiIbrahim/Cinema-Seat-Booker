import { Link, useLocation } from "wouter";
import { Home, Ticket, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Ticket, label: "Tickets", href: "/my-tickets" },
    { icon: User, label: "Profile", href: "/profile" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-lg border-t border-white/10 pb-safe">
      <nav className="flex items-center justify-around h-16 max-w-md mx-auto px-2">
        {navItems.map(({ icon: Icon, label, href }) => {
          const isActive = location === href;
          return (
            <Link key={href} href={href} className="w-full h-full flex items-center justify-center">
              <div
                className={cn(
                  "flex flex-col items-center justify-center gap-1 w-full h-full transition-colors duration-200",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-white"
                )}
              >
                <Icon className={cn("w-6 h-6", isActive && "fill-current")} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{label}</span>
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
