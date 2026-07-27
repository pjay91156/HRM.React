import { useState, type ChangeEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "../services/authService";
import Loader from "../components/common/Loader";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [form, setForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.newPassword) {
      newErrors.newPassword = "New password is required";
    } else if (form.newPassword.length < 6) {
      newErrors.newPassword = "Password must be at least 6 characters";
    }

    if (form.confirmPassword !== form.newPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSubmitError("");

    if (!token) {
      setSubmitError("This reset link is invalid. Please request a new one.");
      return;
    }

    if (!validate()) return;

    try {
      setLoading(true);
      const response = await resetPassword(token, form.newPassword);

      if (response?.success === false) {
        setSubmitError(response.message || "Unable to reset password.");
        return;
      }

      setSuccess(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (error: any) {
      console.error(error);
      setSubmitError(error?.response?.data?.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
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

        <h1 className="text-3xl font-semibold text-[#09132c] mb-2 text-center">
          Reset Password
        </h1>

        <p className="text-center text-gray-600 dark:text-slate-400 mb-8">
          Choose a new password for your account
        </p>

        <div className="bg-white dark:bg-slate-900 border border-[#e9ecef] rounded-lg p-5 sm:p-8 shadow-sm">

          {success ? (
            <div className="text-center space-y-4">
              <p className="text-sm text-gray-700 dark:text-slate-300">
                Your password has been reset successfully. Redirecting you to login...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-[18px]">

              {!token && (
                <p className="text-red-500 text-sm">
                  This reset link is missing its token. Please use the link from your email, or request a new one.
                </p>
              )}

              <div className="flex flex-col">
                <label className="text-sm font-semibold text-[#333e56] mb-2">
                  New Password
                </label>

                <input
                  type="password"
                  name="newPassword"
                  value={form.newPassword}
                  onChange={handleChange}
                  className={inputClass("newPassword")}
                />

                {errors.newPassword && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.newPassword}
                  </p>
                )}
              </div>

              <div className="flex flex-col">
                <label className="text-sm font-semibold text-[#333e56] mb-2">
                  Confirm New Password
                </label>

                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  className={inputClass("confirmPassword")}
                />

                {errors.confirmPassword && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              {submitError && (
                <p className="text-red-500 text-sm">
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#4e91dc] text-white rounded-md text-base font-medium tracking-wide transition-colors hover:bg-[#3b7ec9] active:bg-[#2c6cb3] disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading && <Loader size="sm" />}
                {loading ? "Resetting..." : "Reset Password"}
              </button>

            </form>
          )}
        </div>

        <p className="mt-6 text-sm text-gray-600 dark:text-slate-400 text-center">
          Remembered your password?{" "}
          <Link
            to="/login"
            className="text-[#4a90e2] font-medium hover:underline"
          >
            Back to Login
          </Link>
        </p>

      </div>
    </div>
  );
}
