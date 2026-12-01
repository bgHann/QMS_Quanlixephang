import { matchPath } from "react-router-dom";

export const ROUTES = {
  DASHBOARD: "/dashboard",
  DEVICES: "/devices",
  DEVICE_DETAIL: "/devices/:deviceId",
  SERVICES: "/services",
  SERVICE_CREATE: "/services/create",
  SERVICE_DETAIL: "/services/:serviceId",
  SERVICE_EDIT: "/services/:serviceId/edit",
  COUNTERS: "/counters",
  TICKETS: "/tickets",
  TICKET_RULES: "/tickets/rules",
  RATINGS: "/ratings",
  ROLE_CREATE: "/settings/roles/create",
  ACCOUNTS: "/settings/accounts",
  LOGIN: "/login",
  PROFILE: "/profile",
  ROLES: "/settings/roles",
  ROLE_DETAIL: "/settings/roles/:roleId",
  LOGO: "/settings/logo",
  COUNTER_WORK: "/counters/:counterId/work",
  MAINTENANCE_SCREEN: "/screens/maintenance",
  MAINTENANCE_800X500: "/screens/maintenance/800x500",
  MAINTENANCE_500X800: "/screens/maintenance/500x800",
  MAINTENANCE_HD_SCREEN: "/screens/maintenance/hd",
  MAINTENANCE_1920X1080: "/screens/maintenance/1920x1080",
  MAINTENANCE_1080X1920: "/screens/maintenance/1080x1920",
  COUNTER_CLOSED_SCREEN: "/screens/counter-closed",
  COUNTER_CLOSED_800X500: "/screens/counter-closed/800x500",
  COUNTER_CLOSED_500X800: "/screens/counter-closed/500x800",
  COUNTER_CLOSED_SINGLE: "/screens/counter-closed/single",
  COUNTER_CLOSED_HD_SCREEN: "/screens/counter-closed/hd",
  COUNTER_CLOSED_1920X1080: "/screens/counter-closed/1920x1080",
  COUNTER_CLOSED_1080X1920: "/screens/counter-closed/1080x1920",
  COUNTER_PAUSED_SCREEN: "/screens/counter-paused",
  COUNTER_PAUSED_800X500: "/screens/counter-paused/800x500",
  COUNTER_PAUSED_500X800: "/screens/counter-paused/500x800",
  COUNTER_PAUSED_SINGLE: "/screens/counter-paused/single",
  COUNTER_PAUSED_HD_SCREEN: "/screens/counter-paused/hd",
  COUNTER_PAUSED_1920X1080: "/screens/counter-paused/1920x1080",
  COUNTER_PAUSED_1080X1920: "/screens/counter-paused/1080x1920",
  MULTI_NUMBER_SCREEN: "/screens/multi-number",
  MULTI_NUMBER_800X500: "/screens/multi-number/800x500",
  MULTI_NUMBER_500X800: "/screens/multi-number/500x800",
  MULTI_NUMBER_HD_SCREEN: "/screens/multi-number/hd",
  MULTI_NUMBER_1920X1080: "/screens/multi-number/1920x1080",
  MULTI_NUMBER_1080X1920: "/screens/multi-number/1080x1920",
  SINGLE_NUMBER_SCREEN: "/screens/single-number",
  SINGLE_NUMBER_800X500: "/screens/single-number/800x500",
  SINGLE_NUMBER_500X800: "/screens/single-number/500x800",
  SINGLE_NUMBER_COMPACT: "/screens/single-number/single",
  SINGLE_NUMBER_HD_SCREEN: "/screens/single-number/hd",
  SINGLE_NUMBER_1920X1080: "/screens/single-number/1920x1080",
  SINGLE_NUMBER_1080X1920: "/screens/single-number/1080x1920",
  MAIN_DISPLAY_SCREEN: "/screens/main-display",
  MAIN_DISPLAY_1920X1080: "/screens/main-display/1920x1080",
  MAIN_DISPLAY_1080X1920: "/screens/main-display/1080x1920",
  ROOM_DISPLAY_SCREEN: "/screens/room-display",
  ROOM_DISPLAY_1920X1080: "/screens/room-display/1920x1080",
  ROOM_DISPLAY_1080X1920: "/screens/room-display/1080x1920",
} as const;

type PageTitle = {
  path: string;
  parent: string;
  title: string;
};

// Tiêu đề hiển thị ở Header
export const PAGE_TITLES: PageTitle[] = [
  {
    path: ROUTES.DASHBOARD,
    parent: "",
    title: "Dashboard",
  },
  {
    path: ROUTES.ROLES,
    parent: "Cài đặt hệ thống",
    title: "Quản lý vai trò",
  },
  {
    path: ROUTES.LOGO,
    parent: "Cài đặt hệ thống",
    title: "Thiết lập giao diện",
  },
  {
    path: ROUTES.ROLE_CREATE,
    parent: "Cài đặt hệ thống / Quản lý vai trò",
    title: "Thêm vai trò",
  },
  {
    path: ROUTES.ROLE_DETAIL,
    parent: "Cài đặt hệ thống / Quản lý vai trò",
    title: "Chi tiết vai trò",
  },
  {
    path: ROUTES.ACCOUNTS,
    parent: "Cài đặt hệ thống",
    title: "Quản lý tài khoản",
  },
  {
    path: ROUTES.DEVICES,
    parent: "Thiết bị",
    title: "Danh sách thiết bị", // chỉnh theo Figma của bạn nhóm
  },
  {
    path: ROUTES.DEVICE_DETAIL,
    parent: "Thiết bị / Danh sách thiết bị",
    title: "Chi tiết thiết bị", // chỉnh theo Figma của bạn nhóm
  },
  {
    path: ROUTES.TICKETS,
    parent: "Cấp số",
    title: "Danh sách cấp số",
  },
  {
    path: ROUTES.TICKET_RULES,
    parent: "Cấp số",
    title: "Quy tắc cấp số", // chỉnh theo Figma của nhóm
  },
  {
    path: ROUTES.PROFILE,
    parent: "",
    title: "Hồ sơ cá nhân",
  },
  {
    path: ROUTES.DEVICES,
    parent: "Cài đặt hệ thống",
    title: "Danh sách thiết bị",
  },
  {
    path: ROUTES.DEVICE_DETAIL,
    parent: "Cài đặt hệ thống / Danh sách thiết bị",
    title: "Chi tiết",
  },
  {
    path: ROUTES.SERVICES,
    parent: "Dịch vụ",
    title: "Danh sách dịch vụ",
  },
  {
    path: ROUTES.SERVICE_CREATE,
    parent: "Dịch vụ / Danh sách dịch vụ",
    title: "Thêm dịch vụ",
  },
  {
    path: ROUTES.SERVICE_DETAIL,
    parent: "Dịch vụ / Danh sách dịch vụ",
    title: "Chi tiết",
  },
  {
    path: ROUTES.SERVICE_EDIT,
    parent: "Dịch vụ / Danh sách dịch vụ",
    title: "Cập nhật dịch vụ",
  },
  {
    path: ROUTES.COUNTERS,
    parent: "Quầy dịch vụ",
    title: "Chọn quầy dịch vụ",
  },
];

// Tạo đường dẫn chi tiết theo ID vai trò
export const buildRoleDetailPath = (roleId: string) =>
  `/settings/roles/${encodeURIComponent(roleId)}`;

export const buildServiceDetailPath = (serviceId: string) =>
  `/services/${encodeURIComponent(serviceId)}`;

// Tìm tiêu đề phù hợp với URL hiện tại
export const findPageTitle = (pathname: string) =>
  PAGE_TITLES.find((p) => matchPath({ path: p.path, end: true }, pathname));

export const buildServiceEditPath = (serviceId: string) =>
  `/services/${encodeURIComponent(serviceId)}/edit`;
export const buildCounterWorkPath = (counterId: string) =>
  `/counters/${encodeURIComponent(counterId)}/work`;