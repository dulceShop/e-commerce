import { Outlet } from "react-router-dom";
import { useState } from "react";
import AnnouncementBar from "../components/layout/AnnouncementBar";
import AssistantWidget from "../components/layout/AssistantWidget";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";
import SearchOverlay from "../components/layout/SearchOverlay";
import SideMenu from "../components/layout/SideMenu";

export default function PublicLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-black">
      <AnnouncementBar />
      <Header
        onMenuOpen={() => setIsMenuOpen(true)}
        onSearchOpen={() => setIsSearchOpen(true)}
      />

      <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <SideMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

      <main>
        <Outlet />
      </main>

      <Footer />
      <AssistantWidget />
    </div>
  );
}