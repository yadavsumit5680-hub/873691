import { useState } from "react";
import { useLocation } from "wouter";
import { Eye, EyeOff, ShieldCheck, AlertCircle, ArrowLeft, Copy } from "lucide-react";
import { staffSessionStorage } from "@/lib/storage";

const CREDENTIALS = { username: "admin", password: "staff123" };

export default function StaffLoginPage() {
  const [, navigate] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    if (username === CREDENTIALS.username && password === CREDENTIALS.password) {
      staffSessionStorage.set({ username, loginAt: new Date().toISOString() });
      navigate("/staff/dashboard");
    } else {
      setError("Invalid credentials. Please try again.");
    }
  };

  const autofill = () => {
    setUsername("admin");
    setPassword("staff123");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top bar */}
      <div className="px-4 pt-12 pb-2">
        <button
          onClick={() => navigate("/home")}
          className="flex items-center gap-2 text-gray-400 text-sm font-medium"
        >
          <ArrowLeft size={18} />
          Back to App
        </button>
      </div>

      {/* Hero */}
      <div className="flex flex-col items-center pt-6 pb-8 px-6">
        <div className="w-20 h-20 rounded-3xl bg-primary flex items-center justify-center shadow-xl shadow-primary/30 mb-5">
          <ShieldCheck size={38} className="text-white" />
        </div>
        <h1 className="text-2xl font-extrabold text-gray-900">Staff Login</h1>
        <p className="text-sm text-gray-400 mt-1 font-medium">QueueLess Admin Access</p>
      </div>

      {/* Form card */}
      <div className="flex-1 px-5">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 px-5 py-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                autoComplete="username"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm font-medium text-gray-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 pr-12 text-sm font-medium text-gray-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 p-1"
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-50 text-red-600 rounded-xl px-4 py-3 text-sm border border-red-100">
                <AlertCircle size={16} className="flex-shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white rounded-2xl py-4 font-bold text-base shadow-lg shadow-primary/25 disabled:opacity-70 transition-opacity mt-1 active:scale-[0.98]"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Verifying...
                </span>
              ) : "Login to Staff Panel"}
            </button>
          </form>
        </div>

        {/* Demo credentials card */}
        <button
          onClick={autofill}
          className="w-full mt-4 bg-blue-50 border border-blue-100 rounded-2xl px-5 py-4 text-left active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Demo Credentials</p>
            <div className="flex items-center gap-1 text-blue-400 text-xs font-medium">
              <Copy size={11} />
              Tap to autofill
            </div>
          </div>
          <div className="flex gap-4">
            <div>
              <p className="text-[10px] text-blue-400 font-medium">Username</p>
              <p className="text-blue-700 font-bold text-sm">admin</p>
            </div>
            <div>
              <p className="text-[10px] text-blue-400 font-medium">Password</p>
              <p className="text-blue-700 font-bold text-sm">staff123</p>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}
