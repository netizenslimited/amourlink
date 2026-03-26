import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { Logo } from "@/components/Logo";
import { StepIndicator } from "@/components/StepIndicator";
import { signUp } from "@/lib/auth";
import { createProfile, uploadProfilePhoto } from "@/lib/profile";
import { Upload, ArrowRight, ArrowLeft, CheckCircle2, Eye, EyeOff } from "lucide-react";

const KENYA_COUNTIES = [
  "Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Thika", "Malindi",
  "Kitui", "Machakos", "Nyeri", "Meru", "Kakamega", "Kisii", "Kilifi",
  "Garissa", "Isiolo", "Laikipia", "Lamu", "Mandera", "Marsabit", "Migori",
  "Murang'a", "Nandi", "Narok", "Nyandarua", "Nyamira", "Samburu", "Siaya",
  "Taita Taveta", "Tana River", "Trans Nzoia", "Turkana", "Uasin Gishu",
  "Vihiga", "Wajir", "West Pokot", "Bomet", "Bungoma", "Busia", "Elgeyo Marakwet",
  "Embu", "Homa Bay", "Kajiado", "Kericho", "Kirinyaga", "Kiambu"
];

type FormData = {
  username: string;
  email: string;
  phone: string;
  gender: string;
  county: string;
  looking_for: string;
  password: string;
  confirmPassword: string;
  profilePhoto: File | null;
};

export default function SignupPage() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormData>({
    username: "",
    email: "",
    phone: "",
    gender: "Male",
    county: "Nairobi",
    looking_for: "",
    password: "",
    confirmPassword: "",
    profilePhoto: null,
  });

  const update = (field: keyof FormData, value: string | File | null) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      update("profilePhoto", file);
      const reader = new FileReader();
      reader.onload = (ev) => setPhotoPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const validateStep1 = () => {
    if (!form.username.trim()) return "Username is required";
    if (!form.email.trim() || !form.email.includes("@")) return "Valid email is required";
    if (!form.phone.trim()) return "Phone number is required";
    return "";
  };

  const validateStep2 = () => {
    if (!form.looking_for.trim()) return "Please tell us what you're looking for";
    return "";
  };

  const validateStep3 = () => {
    if (form.password.length < 6) return "Password must be at least 6 characters";
    if (form.password !== form.confirmPassword) return "Passwords do not match";
    return "";
  };

  const handleNext = () => {
    let err = "";
    if (step === 1) err = validateStep1();
    if (step === 2) err = validateStep2();
    if (err) { setError(err); return; }
    setStep((s) => s + 1);
  };

  const handleBack = () => {
    setError("");
    setStep((s) => s - 1);
  };

  const handleSubmit = async () => {
    const err = validateStep3();
    if (err) { setError(err); return; }

    setLoading(true);
    setError("");

    try {
      const { data, error: signUpError } = await signUp(form.email, form.password, {
        username: form.username,
        phone: form.phone,
        gender: form.gender,
        county: form.county,
        looking_for: form.looking_for,
      });

      if (signUpError) throw signUpError;
      if (!data.user) throw new Error("Account creation failed");

      let photoUrl: string | null = null;
      if (form.profilePhoto) {
        const { url } = await uploadProfilePhoto(data.user.id, form.profilePhoto);
        photoUrl = url;
      }

      await createProfile({
        id: data.user.id,
        username: form.username,
        email: form.email,
        phone: form.phone,
        gender: form.gender,
        county: form.county,
        looking_for: form.looking_for,
        profile_photo_url: photoUrl,
      });

      setLocation("/payment");
    } catch (e: any) {
      setError(e.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Logo />

        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">Create Account</h1>
          <p className="text-gray-400 text-sm mt-1">Join thousands finding love</p>
        </div>

        <StepIndicator currentStep={step} totalSteps={3} />

        <div className="text-center mb-6">
          <p className="text-rose-500 text-xs font-semibold tracking-widest uppercase">
            Step {step} of 3
          </p>
          <h2 className="text-white font-bold text-lg mt-1">
            {step === 1 ? "Account Info" : step === 2 ? "Personal Details" : "Security & Photo"}
          </h2>
        </div>

        <div className="bg-[#141414] rounded-2xl p-6 border border-[#222]">
          {/* Step 1 */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-300 mb-2 block">Username</label>
                <input
                  className="form-input"
                  placeholder="Choose username"
                  value={form.username}
                  onChange={(e) => update("username", e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm text-gray-300 mb-2 block">Email</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="your@email.com"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm text-gray-300 mb-2 block">Phone</label>
                <input
                  className={`form-input ${form.phone && !form.phone.startsWith("254") ? "border-rose-600" : ""}`}
                  placeholder="254712345678"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-300 mb-2 block">Gender</label>
                <div className="relative">
                  <select
                    className="form-select"
                    value={form.gender}
                    onChange={(e) => update("gender", e.target.value)}
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                  <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">▾</div>
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-300 mb-2 block">County</label>
                <div className="relative">
                  <select
                    className="form-select"
                    value={form.county}
                    onChange={(e) => update("county", e.target.value)}
                  >
                    {KENYA_COUNTIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">▾</div>
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-300 mb-2 block">Looking for</label>
                <input
                  className={`form-input ${error && !form.looking_for ? "border-rose-600" : ""}`}
                  placeholder="e.g., Serious relationship"
                  value={form.looking_for}
                  onChange={(e) => update("looking_for", e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-300 mb-2 block">Password</label>
                <div className="relative">
                  <input
                    className="form-input pr-12"
                    type={showPassword ? "text" : "password"}
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={(e) => update("password", e.target.value)}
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
              <div>
                <label className="text-sm text-gray-300 mb-2 block">Confirm Password</label>
                <div className="relative">
                  <input
                    className="form-input pr-12"
                    type={showConfirm ? "text" : "password"}
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={(e) => update("confirmPassword", e.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                    onClick={() => setShowConfirm(!showConfirm)}
                  >
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-300 mb-2 block">
                  Profile Photo <span className="text-gray-500">(Optional)</span>
                </label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoChange}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full bg-[#1f1f1f] border border-dashed border-[#333] rounded-xl py-5 flex flex-col items-center gap-2 hover:border-rose-600 transition-colors"
                >
                  {photoPreview ? (
                    <img src={photoPreview} alt="Preview" className="w-16 h-16 rounded-full object-cover" />
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-gray-400" />
                      <span className="text-gray-400 text-sm">Click to upload photo</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {error && (
            <p className="mt-4 text-rose-500 text-sm text-center">{error}</p>
          )}

          <div className="mt-6 flex gap-3">
            {step > 1 && (
              <button
                onClick={handleBack}
                className="flex-1 flex items-center justify-center gap-2 bg-[#2a2a2a] text-white py-4 rounded-full font-semibold hover:bg-[#333] transition-colors"
              >
                <ArrowLeft size={18} /> Back
              </button>
            )}
            {step < 3 ? (
              <button
                onClick={handleNext}
                className="flex-1 flex items-center justify-center gap-2 btn-primary-gradient text-white py-4 rounded-full font-semibold hover:opacity-90 transition-opacity"
              >
                Continue <ArrowRight size={18} />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 btn-primary-gradient text-white py-4 rounded-full font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? "Creating..." : (
                  <>Create Account <CheckCircle2 size={18} /></>
                )}
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-gray-500 text-sm mt-6">
          Already have an account?{" "}
          <button
            onClick={() => setLocation("/login")}
            className="text-rose-500 font-semibold hover:underline"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}
