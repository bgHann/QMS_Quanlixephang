import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../../components/AuthLayout/AuthLayout";
import styles from "./ForgotPassword.module.css";
import { MailCheck, ArrowRight, ArrowLeft } from "lucide-react";

const SendEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email;

  if (!email) {
    navigate("/forgot-password", { replace: true });
    return null;
  }

  return (
    <AuthLayout>
      <div className={styles.content}>
        <div className={styles.successIcon}>
          <MailCheck size={52} color="#FF7605" />
        </div>

        <h1>Đã gửi mã OTP!</h1>

        <p className={styles.description}>
          Chúng tôi đã gửi mã xác minh đến địa chỉ email:
        </p>

        <p className={styles.emailText}>{email}</p>

        <p className={styles.description}>
          Vui lòng kiểm tra hộp thư đến hoặc thư mục Spam để lấy mã OTP.
        </p>

        <button
          type="button"
          className={styles.submitBtn}
          onClick={() =>
            navigate("/verify-otp", {
              state: { email },
            })
          }
        >
          Nhập mã OTP
          <ArrowRight size={18} />
        </button>

        <div className={styles.backLinkWrapper}>
          <button
            type="button"
            className={styles.backLink}
            onClick={() => navigate("/login")}
          >
            <ArrowLeft size={16} />
            Quay lại đăng nhập
          </button>
        </div>
      </div>
    </AuthLayout>
  );
};

export default SendEmail;
