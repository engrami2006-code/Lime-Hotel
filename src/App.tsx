import React from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HotelProvider, useHotel } from './context/HotelContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { PaymentPage } from './pages/PaymentPage';
import { RoomDetailsPage } from './pages/RoomDetailsPage';
import { RoomsPage } from './pages/RoomsPage';

const AppShell: React.FC = () => {
  const { route } = useHotel();

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage />;
      case 'rooms':
        return <RoomsPage />;
      case 'room-details':
        return <RoomDetailsPage roomId={route.roomId} />;
      case 'booking':
        return <BookingPage />;
      case 'payment':
        return <PaymentPage />;
      case 'my-bookings':
        return <MyBookingsPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'admin':
        return <AdminDashboardPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#1E211F]">
      <Header />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <HotelProvider>
      <AppShell />
    </HotelProvider>
  );
}
