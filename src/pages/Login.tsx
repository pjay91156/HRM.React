import { useState, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { login, verifyTwoFactor, resendTwoFactorCode } from "../services/authService";
import { useNavigate } from "react-router-dom";
import { Button, Card, FormField, Input } from "../components/ui";
import hrmLogo from "../assets/images/HRM.png";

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

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center gap-3">
          <img src={hrmLogo} alt="HRM" className="h-12 w-auto object-contain" />
        </div>

        <Card padding="none">
          <div className="p-6 sm:p-8">
            {step === "credentials" ? (
              <>
                <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100 text-center">
                  Welcome back
                </h1>
                <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-1 mb-6">
                  Sign in to continue to your account
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <FormField label="Email" required error={errors.email}>
                    <Input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      error={!!errors.email}
                      autoComplete="email"
                    />
                  </FormField>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        Password<span className="ml-0.5 text-rose-500">*</span>
                      </label>
                      <Link to="/forgot-password" className="text-sm text-primary-600 hover:underline dark:text-primary-400">
                        Forgot password?
                      </Link>
                    </div>
                    <Input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      error={!!errors.password}
                      autoComplete="current-password"
                    />
                    {errors.password && <p className="text-xs text-rose-500">{errors.password}</p>}
                  </div>

                  <label className="-mt-1 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <input type="checkbox" className="h-4 w-4 rounded accent-primary-600" />
                    Remember me
                  </label>

                  <Button type="submit" variant="primary" fullWidth isLoading={loading}>
                    {loading ? "Logging in..." : "Log In"}
                  </Button>
                </form>
              </>
            ) : (
              <>
                <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100 text-center">
                  Verify your identity
                </h1>
                <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-1 mb-6">
                  Enter the 6-digit code we sent to your email
                </p>

                <form onSubmit={handleVerifySubmit} className="space-y-4">
                  <FormField label="Verification code" error={verifyError} hint={resendMessage && !verifyError ? resendMessage : undefined}>
                    <Input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value.replace(/\D/g, ""));
                        setVerifyError("");
                      }}
                      placeholder="000000"
                      error={!!verifyError}
                      className="text-center text-lg tracking-[0.4em]"
                    />
                  </FormField>

                  <Button type="submit" variant="primary" fullWidth isLoading={verifying}>
                    {verifying ? "Verifying..." : "Verify"}
                  </Button>

                  <div className="flex items-center justify-between text-sm">
                    <button
                      type="button"
                      onClick={backToLogin}
                      className="text-slate-500 hover:underline dark:text-slate-400"
                    >
                      Back to login
                    </button>

                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={resending}
                      className="text-primary-600 hover:underline disabled:opacity-60 dark:text-primary-400"
                    >
                      {resending ? "Sending..." : "Resend code"}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </Card>

        {step === "credentials" && (
          <p className="mt-6 text-sm text-slate-500 dark:text-slate-400 text-center">
            Don't have an account?{" "}
            <Link to="/register" className="text-primary-600 font-medium hover:underline dark:text-primary-400">
              Create account
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
