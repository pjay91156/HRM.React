import { useState, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/authService";
import Loader from "../components/common/Loader";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    try {
      setLoading(true);
      await forgotPassword(email.trim());
      setSubmitted(true);
    } catch (error) {
      console.error(error);
      // Even on error, avoid revealing whether the email exists.
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full px-3 py-2.5 border rounded-md text-sm outline-none placeholder-gray-400 dark:placeholder-slate-500 transition-colors
    ${error
      ? "border-red-500"
      : "border-gray-300 dark:border-slate-600 focus:border-[#4a90e2]"
    }`;

  return (
    <div className="min-h-screen bg-[#112240] flex items-center justify-center p-4 sm:p-6 lg:p-8">

      <div className="w-full max-w-[500px] bg-[#f8f9fa] py-8 sm:py-12 px-6 sm:px-10 rounded-sm shadow-2xl border border-gray-200/20">

        <h1 className="text-3xl font-semibold text-[#09132c] mb-2 text-center">
          Forgot Password
        </h1>

        <p className="text-center text-gray-600 dark:text-slate-400 mb-8">
          Enter your email and we'll send you a link to reset your password
        </p>

        <div className="bg-white dark:bg-slate-900 border border-[#e9ecef] rounded-lg p-5 sm:p-8 shadow-sm">

          {submitted ? (
            <div className="text-center space-y-4">
              <p className="text-sm text-gray-700 dark:text-slate-300">
                If an account exists for <span className="font-medium">{email}</span>, a password reset link has been sent to it.
              </p>
              <p className="text-sm text-gray-500 dark:text-slate-400">
                Didn't get it? Check your spam folder, or try again.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-[18px]">

              <div className="flex flex-col">
                <label className="text-sm font-semibold text-[#333e56] mb-2">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={handleChange}
                  className={inputClass}
                />

                {error && (
                  <p className="text-red-500 text-xs mt-1">
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#4e91dc] text-white rounded-md text-base font-medium tracking-wide transition-colors hover:bg-[#3b7ec9] active:bg-[#2c6cb3] disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading && <Loader size="sm" />}
                {loading ? "Sending..." : "Send Reset Link"}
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
