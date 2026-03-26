import { useEffect } from "react";
import { useLocation } from "wouter";
import { Logo } from "@/components/Logo";
import { CheckCircle, MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "0134789765";
const WHATSAPP_MESSAGE = encodeURIComponent(
  "Hi! I just verified my account on AmourLink and I'm ready to find love! 💕 I'm looking forward to connecting with amazing singles."
);

export default function PaymentSuccessPage() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => {
      setLocation("/chat");
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const openWhatsApp = () => {
    const cleanNumber = WHATSAPP_NUMBER.replace(/^0/, "254");
    window.open(`https://wa.me/${cleanNumber}?text=${WHATSAPP_MESSAGE}`, "_blank");
    setLocation("/chat");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center">
        <Logo />

        <div className="bg-[#141414] rounded-2xl p-8 border border-[#222] mt-4">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
          </div>

          <h2 className="text-white text-2xl font-bold mb-2">Payment Verified!</h2>
          <p className="text-gray-400 text-sm mb-6">
            Welcome to AmourLink! Your account is now fully unlocked. Start your journey to find love today.
          </p>

          <button
            onClick={openWhatsApp}
            className="w-full flex items-center justify-center gap-3 bg-green-600 hover:bg-green-700 text-white py-4 rounded-full font-bold text-base transition-colors"
          >
            <MessageCircle size={20} />
            Start Chatting on WhatsApp
          </button>

          <p className="text-gray-600 text-xs mt-5">
            Redirecting automatically in a few seconds...
          </p>
        </div>
      </div>
    </div>
  );
}
