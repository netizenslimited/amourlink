import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Logo } from "@/components/Logo";
import { supabase } from "@/lib/supabase";
import { updatePaymentVerified } from "@/lib/profile";
import { signOut } from "@/lib/auth";
import { LogOut, Zap, Lock, CheckCircle } from "lucide-react";

declare global {
  interface Window {
    PaystackPop: {
      setup: (opts: Record<string, unknown>) => { openIframe: () => void };
    };
  }
}

export default function PaymentPage() {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        setLocation("/login");
        return;
      }
      setUser({ id: data.user.id, email: data.user.email! });

      const { data: profile } = await supabase
        .from("profiles")
        .select("profile_photo_url, payment_verified")
        .eq("id", data.user.id)
        .single();

      if (profile?.payment_verified) {
        setLocation("/chat");
        return;
      }
      if (profile?.profile_photo_url) {
        setProfilePhoto(profile.profile_photo_url);
      }
    });
  }, []);

  const loadPaystackScript = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (window.PaystackPop) { resolve(); return; }
      const script = document.createElement("script");
      script.src = "https://js.paystack.co/v1/inline.js";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load Paystack"));
      document.head.appendChild(script);
    });
  };

  const handlePayment = async () => {
    if (!user) return;
    setLoading(true);

    try {
      await loadPaystackScript();

      const reference = `amourlink_${user.id}_${Date.now()}`;
      const publicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY as string;

      const handler = window.PaystackPop.setup({
        key: publicKey,
        email: user.email,
        amount: 8000,
        currency: "KES",
        ref: reference,
        callback: async (response: { reference: string }) => {
          setLoading(true);
          try {
            const res = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ reference: response.reference }),
            });
            const result = await res.json();
            if (result.success) {
              await updatePaymentVerified(user.id);
              setLocation("/payment-success");
            } else {
              setLocation("/payment-failed");
            }
          } catch {
            setLocation("/payment-failed");
          } finally {
            setLoading(false);
          }
        },
        onClose: () => {
          setLoading(false);
        },
      });

      handler.openIframe();
    } catch (e) {
      setLoading(false);
      console.error(e);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    setLocation("/login");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Logo />

        <div className="bg-[#141414] rounded-2xl p-7 border border-[#222]">
          <div className="flex flex-col items-center mb-6">
            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt="Profile"
                className="w-20 h-20 rounded-full object-cover border-4 border-amber-500 mb-4"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-amber-500 mb-4 flex items-center justify-center">
                <span className="text-2xl">💛</span>
              </div>
            )}
            <h2 className="text-white text-xl font-bold">Verify to Continue</h2>
            <p className="text-gray-400 text-sm mt-1 text-center">
              One-time fee to unlock all features
            </p>
          </div>

          <div className="bg-[#1a1400] border border-amber-900/40 rounded-xl py-5 px-6 mb-6 text-center">
            <p className="text-amber-400 text-4xl font-extrabold tracking-tight">KES 80</p>
            <p className="text-gray-500 text-sm mt-1">Pay once, access forever</p>
          </div>

          <button
            onClick={handlePayment}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 btn-gold-gradient text-white py-4 rounded-full font-bold text-base hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <Zap size={18} fill="white" />
            {loading ? "Processing..." : "Verify Now"}
          </button>

          <div className="flex items-center justify-center gap-4 mt-4">
            <span className="flex items-center gap-1 text-green-400 text-xs">
              <Lock size={12} /> Secure
            </span>
            <span className="flex items-center gap-1 text-amber-400 text-xs">
              <Zap size={12} /> Instant
            </span>
            <span className="flex items-center gap-1 text-green-400 text-xs">
              <CheckCircle size={12} /> M-PESA
            </span>
          </div>
        </div>

        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 text-gray-500 text-sm mx-auto mt-6 hover:text-gray-300 transition-colors"
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>
    </div>
  );
}
