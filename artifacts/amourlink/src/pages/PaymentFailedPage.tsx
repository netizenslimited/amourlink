import { useLocation } from "wouter";
import { Logo } from "@/components/Logo";
import { XCircle, RefreshCw } from "lucide-react";

export default function PaymentFailedPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center">
        <Logo />

        <div className="bg-[#141414] rounded-2xl p-8 border border-[#222] mt-4">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center">
              <XCircle className="w-10 h-10 text-rose-500" />
            </div>
          </div>

          <h2 className="text-white text-2xl font-bold mb-2">Payment Failed</h2>
          <p className="text-gray-400 text-sm mb-6">
            We could not verify your payment. Please try again or contact support.
          </p>

          <button
            onClick={() => setLocation("/payment")}
            className="w-full flex items-center justify-center gap-2 btn-primary-gradient text-white py-4 rounded-full font-bold text-base hover:opacity-90 transition-opacity"
          >
            <RefreshCw size={18} />
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}
