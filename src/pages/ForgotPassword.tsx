import { useState, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/authService";
import { Button, Card, FormField, Input } from "../components/ui";
import hrmLogo from "../assets/images/HRM.png";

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

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center gap-3">
          <img src={hrmLogo} alt="HRM" className="h-12 w-auto object-contain" />
        </div>

        <Card padding="none">
          <div className="p-6 sm:p-8">
            <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100 text-center">
              Forgot password
            </h1>
            <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-1 mb-6">
              Enter your email and we'll send you a link to reset your password
            </p>

            {submitted ? (
              <div className="text-center space-y-2">
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  If an account exists for <span className="font-medium">{email}</span>, a password reset link has been sent to it.
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Didn't get it? Check your spam folder, or try again.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <FormField label="Email" required error={error}>
                  <Input type="email" name="email" value={email} onChange={handleChange} error={!!error} autoComplete="email" />
                </FormField>

                <Button type="submit" variant="primary" fullWidth isLoading={loading}>
                  {loading ? "Sending..." : "Send reset link"}
                </Button>
              </form>
            )}
          </div>
        </Card>

        <p className="mt-6 text-sm text-slate-500 dark:text-slate-400 text-center">
          Remembered your password?{" "}
          <Link to="/login" className="text-primary-600 font-medium hover:underline dark:text-primary-400">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
