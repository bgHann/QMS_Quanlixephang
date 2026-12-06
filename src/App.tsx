
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";

// Trang xác thực
import Login from "./pages/auth/login/Login";
import ForgotPassword from "./pages/auth/forgot/ForgotPassword";
import SendEmail from "./pages/auth/forgot/SendEmail";
import VerifyOtp from "./pages/auth/vetifyOtp/VetifyOtp";
import ResetPassword from "./pages/auth/resetPassword/ResetPassword";

// Layout chính
import MainLayout from "./layouts/MainLayout";

// Các màn hình hiển thị độc lập
import DisplayPage from "./pages/display/DisplayPage";
import CallMonitorPage from "./pages/display/CallMonitorPage";
import CounterDisplayPage from "./pages/display/CounterDisplayPage";

// Module Cài đặt
import RoleListPage from "./pages/settings/roles/RoleListPage";
import RoleDetailPage from "./pages/settings/roles/RoleDetailPage";
import RoleFormPage from "./pages/settings/roles/RoleFormPage";
import AccountListPage from "./pages/settings/accounts/AccountListPage";
import LogoPage from "./pages/settings/logo/LogoPage";

// Module cấp số
import TicketListPage from "./pages/tickets/TicketListPage";
import TicketRulePage from "./pages/tickets/TicketRulePage";

// Module thiết bị
import DeviceListPage from "./pages/devices/DeviceListPage";
import DeviceDetailPage from "./pages/devices/DeviceDetailPage";

// Module dịch vụ
import ServiceListPage from "./pages/services/ServiceListPage";
import AddServicePage from "./pages/services/AddServicePage";
import ServiceDetailPage from "./pages/services/ServiceDetailPage";

// Module quầy dịch vụ
import CounterSelectPage from "./pages/counters/CounterSelectPage";
import CounterWorkPage from "./pages/counters/CounterWorkPage";

// Module Dashboard
import DashboardPage from "./pages/dashboard/DashboardPage";

// Module đánh giá
import ReviewListPage from "./pages/reviews/ReviewListPage";

// Constants
import { ROUTES } from "./constants/routes";

// Kiểm tra đăng nhập
function ProtectedRoutes() {
  const accessToken = localStorage.getItem("accessToken");

  if (!accessToken) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  return <Outlet />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Trang mặc định */}
        <Route
          path="/"
          element={<Navigate to={ROUTES.LOGIN} replace />}
        />

        {/* Các trang xác thực */}
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />
        <Route path="/SendEmail" element={<SendEmail />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Các màn hình hiển thị độc lập */}
        <Route path="/display" element={<DisplayPage />} />
        <Route path="/call-monitor" element={<CallMonitorPage />} />
        <Route
          path="/counter-display"
          element={<CounterDisplayPage />}
        />

        {/* Các trang yêu cầu đăng nhập */}
        <Route element={<ProtectedRoutes />}>
          <Route element={<MainLayout />}>
            {/* Dashboard */}
            <Route
              path={ROUTES.DASHBOARD}
              element={<DashboardPage />}
            />

            {/* Module Cài đặt */}
            <Route
              path={ROUTES.ROLES}
              element={<RoleListPage />}
            />
            <Route
              path={ROUTES.ROLE_CREATE}
              element={<RoleFormPage />}
            />
            <Route
              path={ROUTES.ROLE_DETAIL}
              element={<RoleDetailPage />}
            />
            <Route
              path={ROUTES.ACCOUNTS}
              element={<AccountListPage />}
            />
            <Route
              path={ROUTES.LOGO}
              element={<LogoPage />}
            />

            {/* Module Thiết bị */}
            <Route
              path={ROUTES.DEVICES}
              element={<DeviceListPage />}
            />
            <Route
              path={ROUTES.DEVICE_DETAIL}
              element={<DeviceDetailPage />}
            />

            {/* Module Dịch vụ */}
            <Route
              path={ROUTES.SERVICES}
              element={<ServiceListPage />}
            />
            <Route
              path={ROUTES.SERVICE_CREATE}
              element={<AddServicePage />}
            />
            <Route
              path={ROUTES.SERVICE_EDIT}
              element={<AddServicePage />}
            />
            <Route
              path={ROUTES.SERVICE_DETAIL}
              element={<ServiceDetailPage />}
            />

            {/* Module Quầy dịch vụ */}
            <Route
              path={ROUTES.COUNTERS}
              element={<CounterSelectPage />}
            />

            {/* Module Cấp số */}
            <Route
              path={ROUTES.TICKETS}
              element={<TicketListPage />}
            />
            <Route
              path={ROUTES.TICKET_RULES}
              element={<TicketRulePage />}
            />

            {/* Module Đánh giá */}
            <Route
              path={ROUTES.RATINGS}
              element={<ReviewListPage />}
            />

            {/* Đường dẫn không tồn tại */}
            <Route
              path="*"
              element={<Navigate to={ROUTES.DASHBOARD} replace />}
            />
          </Route>

          {/* Trang làm việc tại quầy */}
          <Route
            path={ROUTES.COUNTER_WORK}
            element={<CounterWorkPage />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
