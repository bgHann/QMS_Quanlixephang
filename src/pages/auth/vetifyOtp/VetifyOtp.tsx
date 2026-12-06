import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../../components/AuthLayout/AuthLayout";
import styles from "../forgot/ForgotPassword.module.css";
import { ArrowLeft, AlertCircle, ShieldCheck } from "lucide-react";
import { verifyOtp } from "../../../api/services/authService";

const VerifyOtp = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email;

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!otp.trim()) {
      setError("Vui lòng nhập mã OTP");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Mã OTP phải gồm 6 chữ số");
      return;
    }

    try {
      setError("");
      setLoading(true);

      const res = await verifyOtp({
        email,
        otp,
      });

      console.log(res.message);

      navigate("/reset-password", {
        state: { email, otp },
      });
    } catch (error) {
      setError("Mã OTP không hợp lệ hoặc đã hết hạn.");
    } finally {
      setLoading(false);
    }
  };

  if (!email) {
    navigate("/forgot-password", { replace: true });
    return null;
  }

  return (
    <AuthLayout>
      <div className={styles.content}>
        <ShieldCheck size={48} color="#FF7605" />

        <h1>Xác minh OTP</h1>

        <p className={styles.description}>
          Nhập mã OTP gồm 6 chữ số đã được gửi đến email:
        </p>

        <p className={styles.emailText}>{email}</p>

        <form onSubmit={handleSubmit} noValidate>
          <div
            className={`${styles.inputWrapper} ${error ? styles.error : ""}`}
          >
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Nhập mã OTP..."
              value={otp}
              className={styles.input}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "");
                setOtp(value);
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
            {loading ? "Đang xác minh..." : "Xác minh OTP"}
          </button>
        </form>

        <div className={styles.backLinkWrapper}>
          <button
            type="button"
            className={styles.backLink}
            onClick={() => navigate("/forgot-password")}
          >
            <ArrowLeft size={16} />
            Quay lại
          </button>
        </div>
      </div>
    </AuthLayout>
  );
};

export default VerifyOtp;
