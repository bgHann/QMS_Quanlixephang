import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./Login.module.css";
import {
  LockKeyhole,
  User,
  Eye,
  EyeOff,
  AlertTriangle,
  AlertCircle,
} from "lucide-react";
import AuthLayout from "../../../components/AuthLayout/AuthLayout";
import { ROUTES } from "../../../constants/routes";
import { authService } from "../../../api/services/authService";
import { saveSession } from "../../../utils/auth";

const Login = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("accessToken")) {
      navigate(ROUTES.DASHBOARD, { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!username.trim() || !password) {
      setError("Tên đăng nhập hoặc mật khẩu không đúng");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const token = await authService.login(username.trim(), password);
      saveSession(token); // lưu accessToken và userId
      navigate(ROUTES.DASHBOARD, { replace: true });
    } catch {
      // BE báo lỗi đăng nhập bằng mã 500 kèm chuỗi lỗi hệ thống, nên hiện chung một câu theo Figma
      setError("Tên đăng nhập hoặc mật khẩu không đúng");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className={styles.loginContent}>
        <h1>Đăng nhập</h1>
        <p className={styles.description}>
          Nhập thông tin của bạn để truy cập an toàn vào hệ thống
        </p>

        <form onSubmit={handleSubmit} noValidate>
          {/* Ô nhập tên đăng nhập */}
          <div
            className={`${styles.inputWrapper} ${error ? styles.error : ""}`}
          >
            <User
              className={error ? styles.iconError : styles.iconDefault}
              size={20}
            />
            <input
              className={styles.input}
              id="username"
              name="username"
              type="text"
              placeholder="Nhập tên đăng nhập"
              autoComplete="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError("");
              }}
            />
            {error && (
              <AlertTriangle size={18} className={styles.iconWarning} />
            )}
          </div>

          {/* Ô nhập mật khẩu */}
          <div
            className={`${styles.inputWrapper} ${error ? styles.error : ""}`}
          >
            <LockKeyhole
              className={error ? styles.iconError : styles.iconDefault}
              size={20}
            />
            <input
              className={styles.input}
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Nhập mật khẩu..."
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError("");
              }}
            />
            {error && (
              <AlertTriangle size={18} className={styles.iconWarning} />
            )}
            <button
              className={styles.togglePassword}
              type="button"
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* Dòng thông báo lỗi */}
          {error && (
            <div className={styles.errorMess}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Nút Đăng nhập */}
          <button
            type="submit"
            className={styles.loginButton}
            disabled={loading}
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>

          {/* Liên kết Quên mật khẩu */}
          <p className={styles.foget}>
            <a href="forgot-password">Quên mật khẩu</a>
          </p>
        </form>
      </div>
    </AuthLayout>
  );
};

export default Login;