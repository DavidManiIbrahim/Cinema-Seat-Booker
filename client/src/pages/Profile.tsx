import { useAuth } from "@/hooks/use-auth";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { User, LogOut, Settings, CreditCard, Bell, ChevronRight, HelpCircle } from "lucide-react";

export default function Profile() {
  const { user, logout } = useAuth();

  if (!user) {
    // Redirect to login handled by protected route logic ideally, 
    // but here we show a guest state just in case
    window.location.href = "/api/login";
    return null;
  }

  const menuItems = [
    { icon: CreditCard, label: "Payment Methods", sub: "Visa ending in 4242" },
    { icon: Bell, label: "Notifications", sub: "On" },
    { icon: Settings, label: "App Settings", sub: "" },
    { icon: HelpCircle, label: "Help & Support", sub: "" },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      <Header title="Profile" />

      <main className="pt-24 px-4 max-w-lg mx-auto">
        {/* Profile Card */}
        <div className="bg-card border border-white/10 rounded-3xl p-6 flex flex-col items-center text-center shadow-xl relative overflow-hidden mb-8">
          <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-primary/20 to-transparent" />
          
          <div className="w-24 h-24 rounded-full border-4 border-card shadow-xl relative z-10 mb-4 overflow-hidden">
            {user.profileImageUrl ? (
              <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-secondary flex items-center justify-center">
                <User className="w-10 h-10 text-white/50" />
              </div>
            )}
          </div>
          
          <h2 className="text-2xl font-display font-bold text-white mb-1">
            {user.firstName} {user.lastName}
          </h2>
          <p className="text-muted-foreground text-sm">{user.email}</p>
          
          <div className="mt-6 flex gap-4 w-full">
            <div className="flex-1 bg-white/5 rounded-2xl p-3 text-center">
              <span className="block text-2xl font-bold text-primary">0</span>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Points</span>
            </div>
            <div className="flex-1 bg-white/5 rounded-2xl p-3 text-center">
              <span className="block text-2xl font-bold text-white">Member</span>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Status</span>
            </div>
          </div>
        </div>

        {/* Menu */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider px-2">Account</h3>
          <div className="bg-card border border-white/10 rounded-2xl overflow-hidden">
            {menuItems.map((item, i) => (
              <button
                key={i}
                className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors border-b border-white/5 last:border-0"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-primary">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-white font-medium text-sm">{item.label}</p>
                    {item.sub && <p className="text-xs text-muted-foreground">{item.sub}</p>}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            ))}
          </div>

          <button
            onClick={() => logout()}
            className="w-full p-4 mt-6 rounded-2xl bg-white/5 border border-white/10 text-red-500 font-bold flex items-center justify-center gap-2 hover:bg-red-500/10 hover:border-red-500/20 transition-all"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
          
          <p className="text-center text-xs text-muted-foreground py-6">
            Version 1.0.0 • Build 2024
          </p>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
