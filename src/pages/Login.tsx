import { useState, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { login, verifyTwoFactor, resendTwoFactorCode } from "../services/authService";
import { useNavigate } from "react-router-dom";
import Loader from "../components/common/Loader";

export default function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const navigate = useNavigate();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const [step, setStep] = useState<"credentials" | "verify">("credentials");
  const [loginToken, setLoginToken] = useState("");
  const [code, setCode] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.email) {
      newErrors.email = "Email is required";
    }

    if (!form.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      setLoading(true);

      const response = await login(form);

      if (response.data?.requiresTwoFactor) {
        setLoginToken(response.data.loginToken);
        setStep("verify");
        return;
      }

      localStorage.setItem("token", response.data.token);
      navigate("/dashboard");

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setVerifyError("");

    if (!code.trim()) {
      setVerifyError("Verification code is required");
      return;
    }

    try {
      setVerifying(true);

      const response = await verifyTwoFactor(loginToken, code.trim());

      if (response?.success === false) {
        setVerifyError(response.message || "Invalid verification code.");
        return;
      }

      localStorage.setItem("token", response.data.token);
      navigate("/dashboard");
    } catch (error: any) {
      console.error(error);
      setVerifyError(error?.response?.data?.message || "Invalid verification code.");
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    setResendMessage("");
    setVerifyError("");

    try {
      setResending(true);
      const response = await resendTwoFactorCode(loginToken);
      setResendMessage(response.message || "A new code has been sent to your email.");
    } catch (error: any) {
      console.error(error);
      setVerifyError(error?.response?.data?.message || "Unable to resend code. Please try logging in again.");
    } finally {
      setResending(false);
    }
  };

  const backToLogin = () => {
    setStep("credentials");
    setLoginToken("");
    setCode("");
    setVerifyError("");
    setResendMessage("");
  };

  const inputClass = (field: string) =>
    `w-full px-3 py-2.5 border rounded-md text-sm outline-none placeholder-gray-400 dark:placeholder-slate-500 transition-colors
    ${errors[field]
      ? "border-red-500"
      : "border-gray-300 dark:border-slate-600 focus:border-[#4a90e2]"
    }`;

  return (
    <div className="min-h-screen bg-[#112240] flex items-center justify-center p-4 sm:p-6 lg:p-8">

      <div className="w-full max-w-[500px] bg-[#f8f9fa] py-8 sm:py-12 px-6 sm:px-10 rounded-sm shadow-2xl border border-gray-200/20">

        {step === "credentials" ? (
          <>
            <h1 className="text-3xl font-semibold text-[#09132c] mb-2 text-center">
              Welcome Back
            </h1>

            <p className="text-center text-gray-600 dark:text-slate-400 mb-8">
              Sign in to continue
            </p>

            <div className="bg-white dark:bg-slate-900 border border-[#e9ecef] rounded-lg p-5 sm:p-8 shadow-sm">

              <form onSubmit={handleSubmit} className="space-y-[18px]">

                {/* EMAIL */}
                <div className="flex flex-col">
                  <label className="text-sm font-semibold text-[#333e56] mb-2">
                    Email
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className={inputClass("email")}
                  />

                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* PASSWORD */}
                <div className="flex flex-col">
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-semibold text-[#333e56]">
                      Password
                    </label>

                    <Link
                      to="/forgot-password"
                      className="text-sm text-[#4a90e2] hover:underline"
                    >
                      Forgot Password?
                    </Link>
                  </div>

                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    className={inputClass("password")}
                  />

                  {errors.password && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* REMEMBER ME */}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-[#4a90e2]"
                  />

                  <label className="text-sm text-gray-600 dark:text-slate-400">
                    Remember me
                  </label>
                </div>

                {/* LOGIN BUTTON */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-[#4e91dc] text-white rounded-md text-base font-medium tracking-wide transition-colors hover:bg-[#3b7ec9] active:bg-[#2c6cb3] disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {loading && <Loader size="sm" />}
                  {loading ? "Logging in..." : "Log In"}
                </button>

              </form>
            </div>

            <p className="mt-6 text-sm text-gray-600 dark:text-slate-400 text-center">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-[#4a90e2] font-medium hover:underline"
              >
                Create Account
              </Link>
            </p>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-semibold text-[#09132c] mb-2 text-center">
              Verify Your Identity
            </h1>

            <p className="text-center text-gray-600 dark:text-slate-400 mb-8">
              Enter the 6-digit code we sent to your email
            </p>

            <div className="bg-white dark:bg-slate-900 border border-[#e9ecef] rounded-lg p-5 sm:p-8 shadow-sm">

              <form onSubmit={handleVerifySubmit} className="space-y-[18px]">

                <div className="flex flex-col">
                  <label className="text-sm font-semibold text-[#333e56] mb-2">
                    Verification Code
                  </label>

                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value.replace(/\D/g, ""));
                      setVerifyError("");
                    }}
                    placeholder="000000"
                    className={`w-full px-3 py-2.5 border rounded-md text-lg tracking-[0.4em] text-center outline-none placeholder-gray-400 dark:placeholder-slate-500 transition-colors ${verifyError
                      ? "border-red-500"
                      : "border-gray-300 dark:border-slate-600 focus:border-[#4a90e2]"
                      }`}
                  />

                  {verifyError && (
                    <p className="text-red-500 text-xs mt-1">
                      {verifyError}
                    </p>
                  )}

                  {resendMessage && !verifyError && (
                    <p className="text-emerald-600 text-xs mt-1">
                      {resendMessage}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={verifying}
                  className="w-full py-3 bg-[#4e91dc] text-white rounded-md text-base font-medium tracking-wide transition-colors hover:bg-[#3b7ec9] active:bg-[#2c6cb3] disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {verifying && <Loader size="sm" />}
                  {verifying ? "Verifying..." : "Verify"}
                </button>

                <div className="flex items-center justify-between text-sm">
                  <button
                    type="button"
                    onClick={backToLogin}
                    className="text-gray-600 dark:text-slate-400 hover:underline"
                  >
                    Back to Login
                  </button>

                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resending}
                    className="text-[#4a90e2] hover:underline disabled:opacity-60"
                  >
                    {resending ? "Sending..." : "Resend Code"}
                  </button>
                </div>

              </form>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
