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
