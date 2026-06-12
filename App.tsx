import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import SplashPage from "@/pages/SplashPage";
import UserLoginPage from "@/pages/UserLoginPage";
import HomePage from "@/pages/HomePage";
import ScannerPage from "@/pages/ScannerPage";
import CartPage from "@/pages/CartPage";
import PaymentPage from "@/pages/PaymentPage";
import SuccessPage from "@/pages/SuccessPage";
import OrdersPage from "@/pages/OrdersPage";
import StaffLoginPage from "@/pages/StaffLoginPage";
import StaffDashboardPage from "@/pages/StaffDashboardPage";
import StaffScanPage from "@/pages/StaffScanPage";
import StaffExceptionsPage from "@/pages/StaffExceptionsPage";
import StaffProductsPage from "@/pages/StaffProductsPage";
import StaffSettingsPage from "@/pages/StaffSettingsPage";
import { staffSessionStorage } from "@/lib/storage";

const queryClient = new QueryClient();

function StaffGuard({ children }: { children: React.ReactNode }) {
  const session = staffSessionStorage.get();
  if (!session) return <Redirect to="/staff" />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <div className="w-full max-w-[390px] mx-auto min-h-screen relative bg-gray-50 shadow-2xl overflow-hidden">
      <Switch>
        <Route path="/" component={SplashPage} />
        <Route path="/login" component={UserLoginPage} />
        <Route path="/home" component={HomePage} />
        <Route path="/scanner" component={ScannerPage} />
        <Route path="/cart" component={CartPage} />
        <Route path="/payment" component={PaymentPage} />
        <Route path="/success" component={SuccessPage} />
        <Route path="/orders" component={OrdersPage} />
        <Route path="/staff" component={StaffLoginPage} />
        <Route path="/staff/dashboard">
          <StaffGuard><StaffDashboardPage /></StaffGuard>
        </Route>
        <Route path="/staff/scan">
          <StaffGuard><StaffScanPage /></StaffGuard>
        </Route>
        <Route path="/staff/exceptions">
          <StaffGuard><StaffExceptionsPage /></StaffGuard>
        </Route>
        <Route path="/staff/products">
          <StaffGuard><StaffProductsPage /></StaffGuard>
        </Route>
        <Route path="/staff/settings">
          <StaffGuard><StaffSettingsPage /></StaffGuard>
        </Route>
        <Route>
          <Redirect to="/" />
        </Route>
      </Switch>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 flex items-start justify-center">
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppRoutes />
        </WouterRouter>
      </div>
      <Toaster position="top-center" richColors />
    </QueryClientProvider>
  );
}

export default App;
