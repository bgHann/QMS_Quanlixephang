import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../../components/AuthLayout/AuthLayout";
import styles from "../forgot/ForgotPassword.module.css";
import { Lock, AlertCircle, ArrowLeft } from "lucide-react";
import { resetPassword } from "../../../api/services/authService";

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email;
  const otp = location.state?.otp;

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      setError("Vui lòng nhập đầy đủ mật khẩu");
      return;
    }

    if (newPassword.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }

    try {
      setError("");
      setLoading(true);

      const res = await resetPassword({
        email,
        newPassword,
        confirmPassword,
      });

      console.log(res.message);

      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      setError("Không thể đặt lại mật khẩu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  if (!email || !otp) {
    navigate("/forgot-password", { replace: true });
    return null;
  }

  return (
    <AuthLayout>
      <div className={styles.content}>
        <h1>Đặt lại mật khẩu</h1>

        <p className={styles.description}>
          Nhập mật khẩu mới cho tài khoản của bạn và xác nhận để hoàn tất quá
          trình.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className={styles.inputWrapper}>
            <Lock size={20} />

            <input
              type="password"
              placeholder="Mật khẩu mới"
              value={newPassword}
              className={styles.input}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (error) setError("");
              }}
            />
          </div>

          <div className={styles.inputWrapper}>
            <Lock size={20} />

            <input
              type="password"
              placeholder="Xác nhận mật khẩu"
              value={confirmPassword}
              className={styles.input}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (error) setError("");
              }}
            />
          </div>

          {error && (
            <div className={styles.errorMess}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? "Đang cập nhật..." : "Đổi mật khẩu"}
          </button>
        </form>

        <div className={styles.backLinkWrapper}>
          <button
            type="button"
            className={styles.backLink}
            onClick={() => navigate("/login")}
          >
            <ArrowLeft size={16} />
            Quay lại trang đăng nhập
          </button>
        </div>
      </div>
    </AuthLayout>
  );
};

export default ResetPassword;
