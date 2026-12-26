import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { RentalProvider, useRental } from './context/RentalContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import DatePickerModal from './components/DatePickerModal';
import RentalBagDrawer from './components/RentalBagDrawer';
import WhatsAppButton from './components/WhatsAppButton';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import CollectionPage from './pages/CollectionPage';
import ProductDetailPage from './pages/ProductDetailPage';
import PricingPage from './pages/PricingPage';
import ReviewsPage from './pages/ReviewsPage';
import ContactPage from './pages/ContactPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function ToastBanner() {
  const { toast } = useRental();
  if (!toast) return null;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full shadow-2xl text-xs font-semibold border backdrop-blur-md transition-all bg-emerald-950 text-ivory-50 border-gold-400">
      <span className={toast.type === 'error' ? 'text-rose-300' : 'text-gold-200'}>
        {toast.message}
      </span>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RentalProvider>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-[#F5EFE1] text-charcoal-900">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/collection" element={<CollectionPage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/reviews" element={<ReviewsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              </Routes>
            </main>
            <Footer />
            <DatePickerModal />
            <RentalBagDrawer />
            <WhatsAppButton />
            <ToastBanner />
          </div>
        </RentalProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
