import { useState, type ChangeEvent } from "react";
import  { type RegisterRequest } from "../models/RegisterModel";
import { register } from "../services/authService";
import { Link } from "react-router-dom";
import { Button, Card, FormField, Input } from "../components/ui";
import hrmLogo from "../assets/images/HRM.png";

export default function Register() {
  const [form, setForm] = useState<RegisterRequest>({
    firstName: "",
    lastName: "",
    companyName: "",
    email: "",
    password: "",
    confirmPassword: ""

  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.firstName) newErrors.firstName = "First name is required";
    if (!form.lastName) newErrors.lastName = "Last name is required";
    if (!form.companyName) newErrors.companyName = "Company name is required";
    if (!form.email) newErrors.email = "Email is required";
    if (!form.password) newErrors.password = "Password is required";
    if (!form.confirmPassword)
      newErrors.confirmPassword = "Confirm password is required";

    if (
      form.password &&
      form.confirmPassword &&
      form.password !== form.confirmPassword
    ) {
      newErrors.confirmPassword = "Passwords do not match";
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
    const response = await register(form);

    if (response.success) {
      setForm({
        firstName: "",
        lastName: "",
        companyName: "",
        email: "",
        password: "",
        confirmPassword: ""
      });
    }
  } catch (error) {
    console.error(error);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans overflow-y-auto">
      <div className="w-full max-w-lg my-auto">
        <div className="mb-6 flex flex-col items-center gap-3">
          <img src={hrmLogo} alt="HRM" className="h-12 w-auto object-contain" />
        </div>

        <Card padding="none">
          <div className="p-6 sm:p-8">
            <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100 text-center mb-6">
              Create your account
            </h1>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="First name" required error={errors.firstName}>
                  <Input
                    type="text"
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    error={!!errors.firstName}
                  />
                </FormField>

                <FormField label="Last name" required error={errors.lastName}>
                  <Input
                    type="text"
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    error={!!errors.lastName}
                  />
                </FormField>
              </div>

              <FormField label="Company name" required error={errors.companyName}>
                <Input
                  type="text"
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  error={!!errors.companyName}
                />
              </FormField>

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

              <FormField label="Password" required error={errors.password}>
                <Input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  error={!!errors.password}
                  autoComplete="new-password"
                />
              </FormField>

              <FormField label="Confirm password" required error={errors.confirmPassword}>
                <Input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  error={!!errors.confirmPassword}
                  autoComplete="new-password"
                />
              </FormField>

              <div>
                <label className="flex items-center gap-2 text-[13px] text-slate-600 dark:text-slate-400 select-none">
                  <input
                    type="checkbox"
                    name="agreeToTerms"
                    onChange={handleChange}
                    className="h-4 w-4 cursor-pointer rounded accent-primary-600"
                  />
                  I accept{" "}
                  <a href="#terms" className="text-primary-600 hover:underline dark:text-primary-400">
                    Terms and conditions
                  </a>
                </label>
                {errors.agreeToTerms && (
                  <p className="mt-1 text-xs text-rose-500">{errors.agreeToTerms}</p>
                )}
              </div>

              <Button type="submit" variant="primary" fullWidth isLoading={loading}>
                {loading ? "Creating account..." : "Continue"}
              </Button>
            </form>
          </div>
        </Card>

        <p className="mt-6 text-sm text-slate-500 dark:text-slate-400 text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-primary-600 font-medium hover:underline dark:text-primary-400">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
