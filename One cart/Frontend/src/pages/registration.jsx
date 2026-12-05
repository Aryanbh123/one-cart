import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout, { PasswordField } from "../components/AuthLayout";
import { authDataContext } from "../context/authContext";
import { userDataContext } from "../context/UserContext";
import {
  AUTH_INPUT_CLASS,
  EMAIL_REGEX,
  authenticateWithGoogle,
  submitAuthRequest,
} from "../utils/auth";

function Registration() {
  const { serverUrl } = useContext(authDataContext) || {};
  const { getCurrentuser } = useContext(userDataContext) || {};
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const passwordLongEnough = formData.password.length >= 8;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      return "Please enter your full name.";
    }
    if (!EMAIL_REGEX.test(formData.email.trim())) {
      return "Please enter a valid email address.";
    }
    if (formData.password.length < 8) {
      return "Password must be at least 8 characters long.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    const result = await submitAuthRequest(
      "/api/auth/registration",
      {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      },
      "Could not create your account. Please try again.",
      serverUrl
    );
    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    await getCurrentuser?.();
    setSuccess(result.data.message || "Account created successfully!");
    setFormData({ name: "", email: "", password: "" });
    redirectTimerRef.current = setTimeout(() => navigate("/"), 800);
  };

  const handleGoogleSignup = async () => {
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
    setSuccess(result.data.message || "Signed up with Google successfully!");
    redirectTimerRef.current = setTimeout(() => navigate("/"), 800);
  };

  return (
    <AuthLayout
      eyebrow="New Season • Men, Women & Kids"
      showcaseTitle="Elevated essentials, crafted for everyday style."
      showcaseSubtitle="Create your One Cart account to unlock member-only drops, sync your wishlist and bag across devices, and track every order effortlessly."
      switchPrompt="Already have an account?"
      switchLabel="Sign in"
      switchTo="/login"
      title="Create your account"
      subtitle="Join One Cart for faster checkout and personalized fashion picks."
      dividerText="or register with email"
      onGoogleClick={handleGoogleSignup}
      googleLoading={googleLoading}
      error={error}
      success={success}
      footerNote="By creating an account, you agree to One Cart's Terms of Service and Privacy Policy."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Full name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={formData.name}
            onChange={handleChange}
            placeholder="Aryan Bhute"
            className={AUTH_INPUT_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Email address
          </label>
          <input
            id="email"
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
          id="password"
          value={formData.password}
          onChange={handleChange}
          autoComplete="new-password"
          minLength={8}
          placeholder="Create a strong password"
          rightSlot={
            <span
              className={`text-xs font-medium ${
                passwordLongEnough ? "text-[#0D9488]" : "text-slate-400"
              }`}
            >
              {passwordLongEnough ? "8+ characters ✓" : "Min. 8 characters"}
            </span>
          }
        />

        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full rounded-xl bg-[#0F172A] px-4 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0D9488] focus:outline-none focus:ring-3 focus:ring-[#0D9488]/30 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Registration;
