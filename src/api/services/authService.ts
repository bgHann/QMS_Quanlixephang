import axios from "axios";
import {
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  LoginRequest,
  LoginResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  VerifyOtpRequest,
  VerifyOtpResponse,
} from "../../types/auth";

// ===== Các hàm của nhóm (đăng nhập, quên mật khẩu) =====
async function login(data: LoginRequest): Promise<LoginResponse> {
  const res = await axios.post("http://localhost:5201/api/Auth/login", data);
  return res.data;
}

async function forgotPassword(
  data: ForgotPasswordRequest,
): Promise<ForgotPasswordResponse> {
  const res = await axios.post(
    "http://localhost:5201/api/Auth/forgot-password",
    data,
  );
  return res.data;
}

async function verifyOtp(data: VerifyOtpRequest): Promise<VerifyOtpResponse> {
  const res = await axios.post(
    "http://localhost:5201/api/Auth/verify-otp",
    data,
  );
  return res.data;
}

async function resetPassword(
  data: ResetPasswordRequest,
): Promise<ResetPasswordResponse> {
  const res = await axios.post(
    "http://localhost:5201/api/Auth/reset-password",
    data,
  );
  return res.data;
}

export { login, forgotPassword, verifyOtp, resetPassword };

// ===== Bản của nhánh kiosk-api (dùng ở Login/đăng xuất) =====
export const authService = {
  // Trả về token JWT
  async login(userName: string, password: string): Promise<string> {
    const res = await axios.post<{ token: string }>("/api/Auth/login", {
      userName,
      password,
    });
    return res.data.token;
  },

  async logout(): Promise<void> {
    await axios.post("/api/Auth/logout");
  },
};