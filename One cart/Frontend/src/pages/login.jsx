import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout, { PasswordField } from "../components/AuthLayout";
import { authDataContext } from "../context/authContext";
import {
  AUTH_INPUT_CLASS,
  EMAIL_REGEX,
  authenticateWithGoogle,
  submitAuthRequest,
} from "../utils/auth";
import { userDataContext } from "../context/UserContext";

function Login() {
  const { serverUrl } = useContext(authDataContext) || {};
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const redirectTimerRef = useRef(null);
  const { getCurrentuser } = useContext(userDataContext) || {};

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!EMAIL_REGEX.test(formData.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!formData.password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    const result = await submitAuthRequest(
      "/api/auth/login",
      {
        email: formData.email.trim(),
        password: formData.password,
      },
      "Invalid email or password.",
      serverUrl
    );
    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    await getCurrentuser?.();
    setSuccess(result.data.message || "Signed in successfully!");
    setFormData({ email: "", password: "" });
    redirectTimerRef.current = setTimeout(() => navigate("/"), 700);
  };

  const handleGoogleLogin = async () => {
    setError("");
    setSuccess("");
    setGoogleLoading(true);
    const result = await authenticateWithGoogle(serverUrl);
    setGoogleLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    await getCurrentuser?.();
    setSuccess(result.data.message || "Signed in with Google successfully!");
    redirectTimerRef.current = setTimeout(() => navigate("/"), 700);
  };

  return (
    <AuthLayout
      eyebrow="Welcome Back • One Cart"
      showcaseTitle="Pick up right where your wardrobe left off."
      showcaseSubtitle="Sign in to view your saved wishlist, sync your shopping bag across devices, and track upcoming deliveries."
      switchPrompt="New to One Cart?"
      switchLabel="Create account"
      switchTo="/signup"
      title="Welcome back"
      subtitle="Sign in to access your One Cart account and orders."
      dividerText="or sign in with email"
      onGoogleClick={handleGoogleLogin}
      googleLoading={googleLoading}
      error={error}
      success={success}
      footerNote="Protected by encrypted session cookies for safe checkout."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Email address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            className={AUTH_INPUT_CLASS}
          />
        </div>

        <PasswordField
          id="login-password"
          value={formData.password}
          onChange={handleChange}
          autoComplete="current-password"
          placeholder="Enter your password"
          rightSlot={
            <button
              type="button"
              onClick={() =>
                setError("Password reset is not available yet. Please contact support if locked out.")
              }
              className="text-xs font-medium text-[#0D9488] hover:text-[#0F766E] transition-colors cursor-pointer"
            >
              Forgot password?
            </button>
          }
        />

        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full rounded-xl bg-[#0F172A] px-4 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0D9488] focus:outline-none focus:ring-3 focus:ring-[#0D9488]/30 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Login;
