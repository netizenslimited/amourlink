import { useState } from "react";
import { useLocation } from "wouter";
import { Logo } from "@/components/Logo";
import { signIn } from "@/lib/auth";
import { getProfile } from "@/lib/profile";
import { Eye, EyeOff, ArrowRight, UserPlus, ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignIn = async () => {
    if (!identifier.trim() || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const { data, error: signInError } = await signIn(identifier, password);
      if (signInError) throw signInError;
      if (!data.user) throw new Error("Login failed");

      const { data: profile } = await getProfile(data.user.id);
      if (profile?.payment_verified) {
        setLocation("/chat");
      } else {
        setLocation("/payment");
      }
    } catch (e: any) {
      setError(e.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Logo />

        <div className="bg-[#141414] rounded-2xl p-7 border border-[#222]">
          <div className="text-center mb-7">
            <h1 className="text-2xl font-bold text-white">Welcome back</h1>
            <p className="text-gray-400 text-sm mt-1">Sign in to continue to AmourLink</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-300 mb-2 block">Username or Email</label>
              <input
                className="form-input"
                placeholder="Enter username or email"
                value={identifier}
                onChange={(e) => { setIdentifier(e.target.value); setError(""); }}
                onKeyDown={(e) => e.key === "Enter" && handleSignIn()}
              />
            </div>
            <div>
              <label className="text-sm text-gray-300 mb-2 block">Password</label>
              <div className="relative">
                <input
                  className="form-input pr-12"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && handleSignIn()}
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-600 bg-[#2a2a2a] accent-rose-600"
                />
                <span className="text-gray-300 text-sm">Remember me</span>
              </label>
              <button className="text-rose-500 text-sm font-medium hover:underline">
                Forgot password?
              </button>
            </div>

            {error && (
              <p className="text-rose-500 text-sm text-center">{error}</p>
            )}

            <button
              onClick={handleSignIn}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 btn-primary-gradient text-white py-4 rounded-full font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 mt-2"
            >
              {loading ? "Signing in..." : (
                <>Sign In <ArrowRight size={18} /></>
              )}
            </button>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#2a2a2a]" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-[#141414] px-4 text-gray-500 text-sm">OR</span>
              </div>
            </div>

            <div>
              <p className="text-center text-gray-500 text-sm mb-3">New to AmourLink?</p>
              <button
                onClick={() => setLocation("/signup")}
                className="w-full flex items-center justify-center gap-2 bg-[#222] border border-[#333] text-white py-4 rounded-full font-semibold hover:bg-[#2a2a2a] transition-colors"
              >
                <UserPlus size={18} /> Create Account
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={() => setLocation("/")}
          className="flex items-center gap-1 text-gray-500 text-sm mx-auto mt-6 hover:text-gray-300 transition-colors"
        >
          <ArrowLeft size={15} /> Back to Home
        </button>
      </div>
    </div>
  );
}
