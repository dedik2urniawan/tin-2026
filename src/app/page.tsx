import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/sections/HeroSection";
import EventDetails from "@/components/sections/EventDetails";
import Footer from "@/components/layout/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex min-h-screen flex-col bg-slate-50">
        <HeroSection />
        <EventDetails />
      </main>
      <Footer />
    </>
  );
}
