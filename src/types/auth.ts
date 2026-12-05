export interface LoginRequest {
  userName: string;
  password: string;
}
export interface LoginResponse {
  token: string;
}
export interface ForgotPasswordRequest {
  email: string;
}
export interface ForgotPasswordResponse {
  message: string;
}
export interface VerifyOtpRequest {
  email: string;
  otp: string;
}
export interface VerifyOtpResponse {
  message: string;
}
export interface ResetPasswordRequest {
  email: string;
  newPassword: string;
  confirmPassword: string;
}
export interface ResetPasswordResponse {
  message: string;
}
