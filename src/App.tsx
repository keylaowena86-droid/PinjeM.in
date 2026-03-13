import { useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import BorrowingForm from "./components/BorrowingForm";
import PublicSchedule from "./components/PublicSchedule";
import PICContacts from "./components/PICContacts";
import AdminDashboard from "./components/AdminDashboard";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState("home");

  const renderContent = () => {
    switch (activeTab) {
      case "home":
        return <Hero onStartBorrowing={() => setActiveTab("borrow")} />;
      case "schedule":
        return <PublicSchedule />;
      case "borrow":
        return (
          <div className="py-12">
            <BorrowingForm onSuccess={() => setActiveTab("schedule")} />
          </div>
        );
      case "contacts":
        return <PICContacts />;
      case "admin":
        return <AdminDashboard />;
      default:
        return <Hero onStartBorrowing={() => setActiveTab("borrow")} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a192f] text-white selection:bg-blue-500/30">
      {/* Background elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] h-[40%] w-[40%] rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="absolute -bottom-[10%] -right-[10%] h-[40%] w-[40%] rounded-full bg-blue-600/10 blur-[120px]" />
      </div>

      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="mt-20 border-t border-white/5 py-12">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 font-bold text-white">
              P
            </div>
            <span className="text-lg font-bold tracking-tight text-white">PinjeM.in</span>
          </div>
          <p className="mt-4 text-sm text-gray-500">
            &copy; {new Date().getFullYear()} PinjeM.in MMTC. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
