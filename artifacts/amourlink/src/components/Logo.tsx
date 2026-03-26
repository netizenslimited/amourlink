import { Heart } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-3 justify-center mb-6">
      <div className="w-11 h-11 logo-gradient rounded-xl flex items-center justify-center shadow-lg">
        <Heart className="w-6 h-6 text-white fill-white" />
      </div>
      <span className="text-2xl font-bold text-white tracking-tight">AmourLink</span>
    </div>
  );
}
