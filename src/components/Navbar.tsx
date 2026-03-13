import { Building2, Calendar, LayoutDashboard, Phone, PlusCircle } from "lucide-react";
import { cn } from "../lib/utils";

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Navbar({ activeTab, setActiveTab }: NavbarProps) {
  const navItems = [
    { id: "home", label: "Home", icon: Building2 },
    { id: "schedule", label: "Schedule", icon: Calendar },
    { id: "borrow", label: "Borrow", icon: PlusCircle },
    { id: "contacts", label: "PIC Contacts", icon: Phone },
    { id: "admin", label: "Admin", icon: LayoutDashboard },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#0a192f]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 font-bold text-white">
            P
          </div>
          <span className="text-xl font-bold tracking-tight text-white">PinjeM.in</span>
        </div>
        
        <div className="hidden md:flex md:items-center md:gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                activeTab === item.id
                  ? "bg-blue-600 text-white"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex md:hidden">
          {/* Mobile menu button could go here */}
        </div>
      </div>
    </nav>
  );
}
