import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, AlertTriangle, CheckCircle2, MessageSquare } from "lucide-react";
import { flaggedStorage, formatDate } from "@/lib/storage";
import { FlaggedTransaction } from "@/lib/types";

export default function StaffExceptionsPage() {
  const [, navigate] = useLocation();
  const [flags, setFlags] = useState<FlaggedTransaction[]>(flaggedStorage.get());
  const [editId, setEditId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");

  const saveNote = (id: string) => {
    const flag = flags.find((f) => f.id === id);
    if (!flag) return;
    flaggedStorage.updateNotes(id, noteText, flag.status);
    setFlags(flaggedStorage.get());
    setEditId(null);
    setNoteText("");
  };

  const resolve = (id: string) => {
    const flag = flags.find((f) => f.id === id);
    if (!flag) return;
    flaggedStorage.updateNotes(id, flag.notes, "resolved");
    setFlags(flaggedStorage.get());
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <div className="bg-white border-b border-gray-100 px-4 pt-12 pb-4 flex items-center gap-3">
        <button onClick={() => navigate("/staff/dashboard")} className="text-gray-500">
          <ArrowLeft size={22} />
        </button>
        <div>
          <h1 className="font-bold text-gray-900 text-xl">Exception Panel</h1>
          <p className="text-xs text-gray-400 mt-0.5">{flags.length} flagged transaction{flags.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-3">
        {flags.length === 0 ? (
          <div className="bg-white rounded-2xl px-4 py-10 text-center shadow-sm border border-gray-50">
            <CheckCircle2 size={36} className="text-primary mx-auto mb-2" />
            <p className="font-semibold text-gray-700">No flagged transactions</p>
            <p className="text-sm text-gray-400 mt-1">All clear!</p>
          </div>
        ) : (
          flags.map((flag) => (
            <div key={flag.id} className="bg-white rounded-2xl shadow-sm border border-gray-50 overflow-hidden">
              <div className={`px-4 py-1 text-xs font-bold uppercase tracking-wide ${flag.status === "resolved" ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"}`}>
                {flag.status === "resolved" ? "Resolved" : "Open"}
              </div>
              <div className="px-4 py-4">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${flag.status === "resolved" ? "bg-green-50" : "bg-amber-50"}`}>
                    <AlertTriangle size={18} className={flag.status === "resolved" ? "text-green-500" : "text-amber-500"} />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800 text-sm">{flag.orderId}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDate(flag.timestamp)}</p>
                    <p className="text-xs text-gray-600 mt-2">{flag.reason}</p>
                    {flag.notes && (
                      <div className="mt-2 bg-gray-50 rounded-lg px-3 py-2">
                        <p className="text-xs text-gray-500 font-medium">Notes:</p>
                        <p className="text-xs text-gray-700 mt-0.5">{flag.notes}</p>
                      </div>
                    )}
                  </div>
                </div>

                {editId === flag.id ? (
                  <div className="mt-3">
                    <textarea
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Add notes..."
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-primary resize-none h-20"
                    />
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => saveNote(flag.id)} className="flex-1 bg-primary text-white rounded-xl py-2 text-sm font-semibold">Save</button>
                      <button onClick={() => setEditId(null)} className="flex-1 bg-gray-50 border border-gray-200 text-gray-600 rounded-xl py-2 text-sm font-semibold">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => { setEditId(flag.id); setNoteText(flag.notes); }}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-gray-50 border border-gray-100 text-gray-600 rounded-xl py-2 text-xs font-semibold"
                    >
                      <MessageSquare size={13} />
                      Add Note
                    </button>
                    {flag.status !== "resolved" && (
                      <button
                        onClick={() => resolve(flag.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-green-50 border border-green-100 text-green-600 rounded-xl py-2 text-xs font-semibold"
                      >
                        <CheckCircle2 size={13} />
                        Mark Resolved
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
