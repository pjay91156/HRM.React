import { useState, type ChangeEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "../services/authService";
import { Button, Card, FormField, Input } from "../components/ui";
import hrmLogo from "../assets/images/HRM.png";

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

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center gap-3">
          <img src={hrmLogo} alt="HRM" className="h-12 w-auto object-contain" />
        </div>

        <Card padding="none">
          <div className="p-6 sm:p-8">
            <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100 text-center">
              Reset password
            </h1>
            <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-1 mb-6">
              Choose a new password for your account
            </p>

            {success ? (
              <p className="text-center text-sm text-slate-700 dark:text-slate-300">
                Your password has been reset successfully. Redirecting you to login...
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {!token && (
                  <p className="text-sm text-rose-500">
                    This reset link is missing its token. Please use the link from your email, or request a new one.
                  </p>
                )}

                <FormField label="New password" required error={errors.newPassword}>
                  <Input
                    type="password"
                    name="newPassword"
                    value={form.newPassword}
                    onChange={handleChange}
                    error={!!errors.newPassword}
                    autoComplete="new-password"
                  />
                </FormField>

                <FormField label="Confirm new password" required error={errors.confirmPassword}>
                  <Input
                    type="password"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    error={!!errors.confirmPassword}
                    autoComplete="new-password"
                  />
                </FormField>

                {submitError && <p className="text-sm text-rose-500">{submitError}</p>}

                <Button type="submit" variant="primary" fullWidth isLoading={loading}>
                  {loading ? "Resetting..." : "Reset password"}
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
