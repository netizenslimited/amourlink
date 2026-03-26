import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Logo } from "@/components/Logo";
import { supabase } from "@/lib/supabase";
import { signOut } from "@/lib/auth";
import { MessageCircle, Heart, LogOut, Users, Sparkles } from "lucide-react";

const WHATSAPP_NUMBER = "0134789765";
const WHATSAPP_MESSAGE = encodeURIComponent(
  "Hi! I'm on AmourLink and ready to connect with amazing singles worldwide! 💕 Let's find love together!"
);

export default function ChatPage() {
  const [, setLocation] = useLocation();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        setLocation("/login");
        return;
      }
      const { data: prof } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();

      if (!prof?.payment_verified) {
        setLocation("/payment");
        return;
      }
      setProfile(prof);
      setLoading(false);
    });
  }, []);

  const openWhatsApp = () => {
    const cleanNumber = WHATSAPP_NUMBER.replace(/^0/, "254");
    window.open(`https://wa.me/${cleanNumber}?text=${WHATSAPP_MESSAGE}`, "_blank");
  };

  const handleSignOut = async () => {
    await signOut();
    setLocation("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-white text-center">
          <div className="w-12 h-12 border-4 border-rose-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col px-4 py-8">
      <div className="w-full max-w-sm mx-auto">
        <Logo />

        {/* Welcome card */}
        <div className="bg-gradient-to-br from-rose-900/40 to-purple-900/40 border border-rose-800/30 rounded-2xl p-6 mb-5">
          <div className="flex items-center gap-4">
            {profile?.profile_photo_url ? (
              <img
                src={profile.profile_photo_url}
                alt="Profile"
                className="w-14 h-14 rounded-full object-cover border-2 border-rose-500"
              />
            ) : (
              <div className="w-14 h-14 rounded-full logo-gradient flex items-center justify-center">
                <Heart className="w-7 h-7 text-white fill-white" />
              </div>
            )}
            <div>
              <p className="text-gray-400 text-xs">Welcome back,</p>
              <h2 className="text-white text-lg font-bold">{profile?.username}</h2>
              <p className="text-rose-400 text-xs">{profile?.county} · {profile?.gender}</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="bg-[#141414] border border-[#222] rounded-xl p-4 text-center">
            <Users className="w-5 h-5 text-rose-500 mx-auto mb-1" />
            <p className="text-white font-bold text-lg">2.4K</p>
            <p className="text-gray-500 text-xs">Singles</p>
          </div>
          <div className="bg-[#141414] border border-[#222] rounded-xl p-4 text-center">
            <Heart className="w-5 h-5 text-pink-500 mx-auto mb-1" />
            <p className="text-white font-bold text-lg">890</p>
            <p className="text-gray-500 text-xs">Matches</p>
          </div>
          <div className="bg-[#141414] border border-[#222] rounded-xl p-4 text-center">
            <Sparkles className="w-5 h-5 text-amber-500 mx-auto mb-1" />
            <p className="text-white font-bold text-lg">Active</p>
            <p className="text-gray-500 text-xs">Now</p>
          </div>
        </div>

        {/* Looking for */}
        <div className="bg-[#141414] border border-[#222] rounded-xl p-5 mb-5">
          <h3 className="text-gray-400 text-xs uppercase tracking-wider mb-1">Looking for</h3>
          <p className="text-white font-medium">{profile?.looking_for || "Finding love"}</p>
        </div>

        {/* Main CTA */}
        <div className="bg-[#141414] rounded-2xl p-6 border border-[#222] mb-5">
          <h3 className="text-white font-bold text-lg mb-2 text-center">
            Connect with Singles Now
          </h3>
          <p className="text-gray-400 text-sm text-center mb-5">
            Chat directly with verified singles worldwide looking for love, just like you.
          </p>

          <button
            onClick={openWhatsApp}
            className="w-full flex items-center justify-center gap-3 bg-green-600 hover:bg-green-700 text-white py-4 rounded-full font-bold text-base transition-colors"
          >
            <MessageCircle size={22} />
            Chat on WhatsApp
          </button>

          <p className="text-gray-600 text-xs text-center mt-3">
            WhatsApp: {WHATSAPP_NUMBER}
          </p>
        </div>

        {/* Sign out */}
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 text-gray-500 text-sm mx-auto hover:text-gray-300 transition-colors"
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>
    </div>
  );
}
