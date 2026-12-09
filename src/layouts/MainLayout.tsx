
import { useState } from "react";
import { Button, Layout, Menu } from "antd";

import type { MenuProps } from "antd";

import {
  Outlet,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { LeftOutlined, RightOutlined } from "@ant-design/icons";

import {
  LayoutDashboard,
  Monitor,
  MessagesSquare,
  MessageSquare,
  Hospital,
  FileText,
  Settings,
} from "lucide-react";

import { findPageTitle, ROUTES } from "../constants/routes";

import logo from "../assets/images/Logo.png";
import HeaderUser from "../components/common/HeaderUser";
import styles from "./MainLayout.module.css";
import logoIcon from "../assets/images/LogoIcon.png";

const { Sider, Header, Content } = Layout;

const menuItems: MenuProps["items"] = [
  {
    key: ROUTES.DASHBOARD,
    icon: <LayoutDashboard size={18} strokeWidth={1.8} />,
    label: "Dashboard",
  },
  {
    key: ROUTES.DEVICES,
    icon: <Monitor size={18} strokeWidth={1.8} />,
    label: "Thiết bị",
  },
  {
    key: ROUTES.SERVICES,
    icon: <MessagesSquare size={18} strokeWidth={1.8} />,
    label: "Dịch vụ",
  },
  {
    key: ROUTES.COUNTERS,
    icon: <Hospital size={18} strokeWidth={1.8} />,
    label: "Quầy dịch vụ",
  },
  {
    key: ROUTES.TICKETS,
    icon: <FileText size={18} strokeWidth={1.8} />,
    label: "Cấp số",
  },
  {
    key: ROUTES.RATINGS,
    icon: <MessageSquare size={18} strokeWidth={1.8} />,
    label: "Đánh giá",
  },
  {
    key: "settings",
    icon: <Settings size={18} strokeWidth={1.8} />,
    label: "Cài đặt hệ thống",
    children: [
      { key: ROUTES.ROLES, label: "Quản lý vai trò" },
      { key: ROUTES.ACCOUNTS, label: "Quản lý tài khoản" },
      { key: ROUTES.LOGO, label: "Logo" },
    ],
  },
];

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);

  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const page = findPageTitle(pathname);

  // Xác định trang cấp số
  const isTicketPage =
    pathname === ROUTES.TICKETS ||
    pathname.startsWith(`${ROUTES.TICKETS}/`);

  // Xác định trang đánh giá
  const isRatingPage =
    pathname === ROUTES.RATINGS ||
    pathname.startsWith(`${ROUTES.RATINGS}/`);

  // Xác định tab hiện tại của trang đánh giá
  const isReviewTemplate =
    searchParams.get("tab") === "template";

  // Tiêu đề trang cấp số
  const ticketTitle = "Danh sách cấp số";

  // Tiêu đề trang đánh giá thay đổi theo tab
  const ratingTitle = isReviewTemplate
    ? "Cài đặt mẫu đánh giá"
    : "Danh sách đánh giá";

  // Xác định tiêu đề Header
  const headerTitle = isTicketPage
    ? ticketTitle
    : isRatingPage
      ? ratingTitle
      : page?.title;

  // Xác định tiêu đề cấp cha
  const headerParent = isTicketPage
    ? "Cấp số"
    : isRatingPage
      ? "Đánh giá"
      : page?.parent;

  return (
    <Layout className={styles.layout}>
      {/* Sidebar */}
      <Sider
        width={250}
        collapsedWidth={72}
        collapsed={collapsed}
        trigger={null}
        theme="light"
        className={styles.sider}
      >
        <div className={styles.logoWrap}>
          <img
            src={collapsed ? logoIcon : logo}
            alt="QMS Logo"
            className={collapsed ? styles.logoCollapsed : styles.logo}
          />
        </div>

        <Button
          shape="circle"
          size="small"
          icon={collapsed ? <RightOutlined /> : <LeftOutlined />}
          onClick={() => setCollapsed(!collapsed)}
          className={styles.toggleButton}
        />

        <Menu
          mode="inline"
          items={menuItems}
          selectedKeys={[
            pathname.startsWith(ROUTES.ROLES)
              ? ROUTES.ROLES
              : pathname.startsWith(ROUTES.TICKETS)
                ? ROUTES.TICKETS
                : pathname.startsWith(ROUTES.DEVICES)
                  ? ROUTES.DEVICES
                  : pathname,
          ]}
          defaultOpenKeys={
            pathname.startsWith("/settings") ? ["settings"] : []
          }
          onClick={({ key }) => navigate(key)}
          className={styles.menu}
        />
      </Sider>

      {/* Main content */}
      <Layout className={styles.inner}>
        {/* Header */}
        <Header className={styles.header}>
          <div className={styles.headerTitleWrap}>
            {headerParent && (
              <div className={styles.pageParent}>
                {headerParent}
              </div>
            )}

            <div className={styles.pageTitle}>
              {headerTitle}
            </div>
          </div>

          <HeaderUser />
        </Header>

        {/* Page content */}
        <Content className={styles.content}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
