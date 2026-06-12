import { useEffect } from "react";
import { useLocation } from "wouter";
import { CheckCircle } from "lucide-react";
import { userProfileStorage } from "@/lib/storage";

export default function SplashPage() {
  const [, navigate] = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => {
      const profile = userProfileStorage.get();
      navigate(profile ? "/home" : "/login");
    }, 2200);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-primary relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-[-100px] right-[-100px] w-64 h-64 rounded-full bg-white/10" />
        <div className="absolute bottom-[-80px] left-[-60px] w-48 h-48 rounded-full bg-white/10" />
        <div className="absolute top-1/2 left-[-30px] w-24 h-24 rounded-full bg-white/10" />
      </div>

      <div className="relative flex flex-col items-center gap-6">
        <div className="animate-bounce-in">
          <div className="bg-white rounded-3xl p-5 shadow-2xl">
            <CheckCircle size={56} className="text-primary animate-pulse" strokeWidth={2} />
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-4xl font-bold text-white tracking-tight">QueueLess</h1>
          <p className="text-white/80 mt-2 text-base font-medium">Skip the Queue, Shop Smarter</p>
        </div>

        <div className="mt-4 flex gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-2 rounded-full bg-white/40 animate-pulse"
              style={{
                width: i === 1 ? "24px" : "8px",
                animationDelay: `${i * 0.2}s`,
                backgroundColor: i === 1 ? "white" : undefined,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
