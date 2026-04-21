import { Navigate, Route, Routes } from "react-router-dom";
import { ShellLayout } from "@/components/ShellLayout";
import { AccountPage } from "@/pages/AccountPage";
import { BookingPage } from "@/pages/BookingPage";
import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { ProDashboardPage } from "@/pages/ProDashboardPage";
import { ProsPage } from "@/pages/ProsPage";
import { RefundsPage } from "@/pages/RefundsPage";
import { TermsPage } from "@/pages/TermsPage";

export default function App() {
  return (
    <Routes>
      <Route element={<ShellLayout />}>
        <Route index element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/play" element={<ProsPage />} />
        <Route path="/pro/dashboard" element={<ProDashboardPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/refunds" element={<RefundsPage />} />
        <Route path="/bookings/:bookingId" element={<BookingPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
