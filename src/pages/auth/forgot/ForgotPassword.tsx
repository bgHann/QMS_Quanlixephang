import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../../../components/AuthLayout/AuthLayout";
import styles from "./ForgotPassword.module.css";
import { Mail, ArrowLeft, AlertCircle } from "lucide-react";
import { forgotPassword } from "../../../api/services/authService";

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) {
      setError("Vui lòng nhập email đã đăng ký");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setError("Email không đúng định dạng");
      return;
    }

    try {
      setError("");
      setLoading(true);

      const res = await forgotPassword({ email });

      console.log(res.message);

      navigate("/SendEmail", {
        state: { email },
      });
    } catch (error) {
      setError("Không thể gửi mã OTP. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className={styles.content}>
        <h1>Quên mật khẩu</h1>

        <p className={styles.description}>
          Vui lòng cung cấp email đã đăng ký. Chúng tôi sẽ gửi mã OTP để xác
          minh và đặt lại mật khẩu của bạn.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div
            className={`${styles.inputWrapper} ${error ? styles.error : ""}`}
          >
            <Mail
              className={error ? styles.iconError : styles.iconDefault}
              size={20}
            />

            <input
              type="email"
              placeholder="Nhập email..."
              value={email}
              className={styles.input}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setEmail(e.target.value);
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
            {loading ? "Đang gửi..." : "Tiếp tục"}
          </button>

          <div className={styles.backLinkWrapper}>
            <a href="/login" className={styles.backLink}>
              <ArrowLeft size={16} />
              <span>Quay lại trang đăng nhập</span>
            </a>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;
