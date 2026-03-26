import { useLocation } from "wouter";
import { Logo } from "@/components/Logo";
import { Heart, Users, Shield, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { getProfile } from "@/lib/profile";

export default function LandingPage() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        const { data: profile } = await getProfile(data.user.id);
        if (profile?.payment_verified) {
          setLocation("/chat");
        } else {
          setLocation("/payment");
        }
      }
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm text-center">
        <Logo />

        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-white leading-tight">
            Find Your <span className="text-rose-500">Perfect</span> Match
          </h1>
          <p className="text-gray-400 mt-3 text-sm leading-relaxed">
            Connect with verified singles worldwide. Real conversations, real connections, real love.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-8">
          {[
            { icon: Users, label: "2,400+ Singles", color: "text-rose-400" },
            { icon: Shield, label: "100% Verified", color: "text-green-400" },
            { icon: Heart, label: "890 Matches", color: "text-pink-400" },
            { icon: Sparkles, label: "Kenya & World", color: "text-amber-400" },
          ].map(({ icon: Icon, label, color }) => (
            <div key={label} className="bg-[#141414] border border-[#222] rounded-xl py-4 px-3 flex flex-col items-center gap-2">
              <Icon className={`w-5 h-5 ${color}`} />
              <span className="text-white text-xs font-medium">{label}</span>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <button
            onClick={() => setLocation("/signup")}
            className="w-full btn-primary-gradient text-white py-4 rounded-full font-bold text-base hover:opacity-90 transition-opacity"
          >
            Get Started — It's Free
          </button>
          <button
            onClick={() => setLocation("/login")}
            className="w-full bg-[#1f1f1f] border border-[#333] text-white py-4 rounded-full font-semibold hover:bg-[#2a2a2a] transition-colors"
          >
            Sign In
          </button>
        </div>

        <p className="text-gray-600 text-xs mt-6">
          Join thousands finding love every day ❤️
        </p>
      </div>
    </div>
  );
}
