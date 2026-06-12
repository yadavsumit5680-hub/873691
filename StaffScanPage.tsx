import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";
import { ArrowLeft, CheckCircle2, XCircle, AlertTriangle, ScanLine, Upload, Camera, ImageIcon, X } from "lucide-react";
import { orderStorage, verifiedQrStorage, flaggedStorage, scanCountStorage, generateOrderId, formatCurrency, formatDate } from "@/lib/storage";
import { Order } from "@/lib/types";

type ScanState = "scanning" | "valid" | "invalid" | "already_scanned" | "spot_check";
type InputMode = "camera" | "upload";

interface QRData {
  orderId: string;
  amount: number;
  timestamp: string;
  storeName: string;
  items: { name: string; qty: number; price: number }[];
  customerName?: string;
  customerPhone?: string;
}

export default function StaffScanPage() {
  const [, navigate] = useLocation();
  const [scanState, setScanState] = useState<ScanState>("scanning");
  const [inputMode, setInputMode] = useState<InputMode>("camera");
  const [order, setOrder] = useState<Order | null>(null);
  const [qrData, setQrData] = useState<QRData | null>(null);
  const [firstScanTime, setFirstScanTime] = useState<string | null>(null);
  const [scanning, setScanning] = useState(true);

  // Upload state
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadProcessing, setUploadProcessing] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (inputMode !== "camera" || !scanning) return;

    const scanner = new Html5QrcodeScanner(
      "staff-qr-reader",
      { fps: 10, qrbox: { width: 260, height: 260 } },
      false
    );

    scanner.render(
      (decodedText) => {
        scanner.clear().catch(() => {});
        setScanning(false);
        processQR(decodedText);
      },
      () => {}
    );

    return () => { scanner.clear().catch(() => {}); };
  }, [scanning, inputMode]);

  const processQR = (raw: string) => {
    try {
      const data: QRData = JSON.parse(raw);
      if (!data.orderId || !data.amount) throw new Error("Invalid QR");

      const existingOrder = orderStorage.findById(data.orderId);
      const firstScan = verifiedQrStorage.wasVerified(data.orderId);

      if (firstScan) {
        setFirstScanTime(firstScan);
        setScanState("already_scanned");
        return;
      }

      const count = scanCountStorage.increment();
      const spotCheck = count % 5 === 0;

      if (existingOrder) {
        setOrder(existingOrder);
        setQrData(data);
        setScanState(spotCheck ? "spot_check" : "valid");
      } else {
        setQrData(data);
        setScanState("invalid");
      }
    } catch {
      setScanState("invalid");
    }
  };

  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setUploadError("Please upload an image file (PNG, JPG, etc.)");
      return;
    }
    setUploadError("");
    setUploadProcessing(true);

    const reader = new FileReader();
    reader.onload = (e) => setUploadedImage(e.target?.result as string);
    reader.readAsDataURL(file);

    try {
      const html5Qr = new Html5Qrcode("upload-qr-hidden");
      const result = await html5Qr.scanFile(file, false);
      await html5Qr.clear();
      setUploadProcessing(false);
      processQR(result);
    } catch {
      setUploadProcessing(false);
      setUploadError("No QR code found in this image. Please try a clearer photo.");
    }
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const markVerified = () => {
    if (order) {
      verifiedQrStorage.markVerified(order.id);
      orderStorage.update(order.id, { status: "verified", verifiedAt: new Date().toISOString() });
    }
    scanAgain();
  };

  const flagIssue = () => {
    if (order || qrData) {
      flaggedStorage.add({
        id: generateOrderId(),
        orderId: order?.id ?? qrData?.orderId ?? "unknown",
        reason: "Staff flagged discrepancy during scan",
        timestamp: new Date().toISOString(),
        notes: "",
        status: "open",
      });
    }
    navigate("/staff/exceptions");
  };

  const scanAgain = () => {
    setScanState("scanning");
    setOrder(null);
    setQrData(null);
    setFirstScanTime(null);
    setScanning(true);
    setUploadedImage(null);
    setUploadError("");
    setUploadProcessing(false);
  };

  const switchMode = (mode: InputMode) => {
    setInputMode(mode);
    setUploadedImage(null);
    setUploadError("");
    setUploadProcessing(false);
    if (mode === "camera") {
      setScanning(true);
    }
  };

  const isResultShowing = scanState !== "scanning";

  return (
    <div className={`min-h-screen flex flex-col relative overflow-hidden ${inputMode === "camera" && !isResultShowing ? "bg-black" : "bg-gray-50"}`}>
      {/* Hidden div required by Html5Qrcode for file scanning */}
      <div id="upload-qr-hidden" className="hidden" />

      {/* Header */}
      <div className={`absolute top-0 left-0 right-0 z-20 flex items-center gap-3 px-4 pt-12 pb-4 ${isResultShowing ? "" : ""}`}>
        <button
          onClick={() => navigate("/staff/dashboard")}
          className={`w-10 h-10 rounded-full flex items-center justify-center ${inputMode === "camera" && !isResultShowing ? "bg-black/40 backdrop-blur-sm" : "bg-white shadow-sm border border-gray-100"}`}
        >
          <ArrowLeft size={20} className={inputMode === "camera" && !isResultShowing ? "text-white" : "text-gray-700"} />
        </button>
        <p className={`font-semibold ${inputMode === "camera" && !isResultShowing ? "text-white" : "text-gray-800"}`}>
          Scan Customer QR
        </p>
      </div>

      {/* Mode switcher — only when not showing result */}
      {!isResultShowing && (
        <div className={`absolute z-20 left-4 right-4 flex gap-2 rounded-2xl p-1 ${inputMode === "camera" ? "top-24 bg-black/30 backdrop-blur-sm" : "top-24 bg-white shadow-sm border border-gray-100"}`}>
          <button
            onClick={() => switchMode("camera")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              inputMode === "camera"
                ? "bg-primary text-white shadow"
                : "text-gray-500"
            }`}
          >
            <Camera size={15} />
            Camera Scan
          </button>
          <button
            onClick={() => switchMode("upload")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              inputMode === "upload"
                ? "bg-primary text-white shadow"
                : "text-gray-500"
            }`}
          >
            <Upload size={15} />
            Upload QR
          </button>
        </div>
      )}

      {/* ── CAMERA MODE ── */}
      {inputMode === "camera" && !isResultShowing && (
        <>
          <div id="staff-qr-reader" className="absolute inset-0 w-full" />
          <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
            <div className="relative w-[260px] h-[260px]">
              <div className="absolute top-0 left-0 w-14 h-14 border-t-4 border-l-4 border-primary rounded-tl-xl" />
              <div className="absolute top-0 right-0 w-14 h-14 border-t-4 border-r-4 border-primary rounded-tr-xl" />
              <div className="absolute bottom-0 left-0 w-14 h-14 border-b-4 border-l-4 border-primary rounded-bl-xl" />
              <div className="absolute bottom-0 right-0 w-14 h-14 border-b-4 border-r-4 border-primary rounded-br-xl" />
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-primary/70 animate-scan-line" />
            </div>
          </div>
          <div className="absolute bottom-10 left-0 right-0 text-center z-10">
            <p className="text-white/70 text-sm font-medium">Align customer's exit QR within frame</p>
          </div>
        </>
      )}

      {/* ── UPLOAD MODE ── */}
      {inputMode === "upload" && !isResultShowing && (
        <div className="flex-1 flex flex-col px-4 pt-44 pb-8">
          {/* Drop zone */}
          <div
            ref={dropRef}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleFileDrop}
            onClick={() => !uploadedImage && fileInputRef.current?.click()}
            className={`relative flex flex-col items-center justify-center rounded-3xl border-2 border-dashed transition-all cursor-pointer min-h-[260px] ${
              dragging
                ? "border-primary bg-primary/5 scale-[1.02]"
                : uploadedImage
                ? "border-gray-200 bg-white shadow-sm cursor-default"
                : "border-gray-200 bg-white hover:border-primary hover:bg-primary/5"
            }`}
          >
            {uploadProcessing ? (
              <div className="flex flex-col items-center gap-4 py-8">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <svg className="animate-spin h-7 w-7 text-primary" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                </div>
                <p className="text-gray-500 font-medium text-sm">Reading QR code...</p>
              </div>
            ) : uploadedImage ? (
              <div className="w-full p-4">
                <div className="relative">
                  <img src={uploadedImage} alt="Uploaded QR" className="w-full max-h-60 object-contain rounded-2xl" />
                  <button
                    onClick={(e) => { e.stopPropagation(); setUploadedImage(null); setUploadError(""); }}
                    className="absolute top-2 right-2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center"
                  >
                    <X size={14} className="text-white" />
                  </button>
                </div>
                {uploadError && (
                  <div className="mt-3 bg-red-50 border border-red-100 rounded-xl px-3 py-2 text-center">
                    <p className="text-red-600 text-xs font-medium">{uploadError}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 py-10 px-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <ImageIcon size={28} className="text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-gray-700 text-sm">Tap to upload QR image</p>
                  <p className="text-xs text-gray-400 mt-1">or drag & drop here</p>
                  <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP supported</p>
                </div>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileSelect(f); e.target.value = ""; }}
          />

          {/* Action buttons */}
          <div className="mt-4 space-y-2">
            {uploadError && (
              <button
                onClick={() => { setUploadedImage(null); setUploadError(""); fileInputRef.current?.click(); }}
                className="w-full bg-primary text-white rounded-2xl py-4 font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/25"
              >
                <Upload size={18} />
                Try Another Image
              </button>
            )}
            {!uploadedImage && !uploadError && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-primary text-white rounded-2xl py-4 font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/25"
              >
                <Upload size={18} />
                Choose Image from Gallery
              </button>
            )}
          </div>

          <p className="text-center text-xs text-gray-400 mt-4">
            Upload a screenshot or photo of the customer's exit QR code
          </p>
        </div>
      )}

      {/* ── RESULT OVERLAYS ── */}

      {scanState === "valid" && (order || qrData) && (
        <div className="absolute inset-0 bg-white z-30 overflow-y-auto pb-8">
          <div className="bg-primary px-5 pt-14 pb-6 text-center">
            <CheckCircle2 size={52} className="text-white mx-auto mb-3" />
            <h2 className="text-white text-xl font-bold">PAYMENT VERIFIED</h2>
            <p className="text-white/80 text-sm mt-1">Customer may proceed</p>
          </div>
          <div className="px-4 mt-5 space-y-3">
            {/* Customer info card */}
            {(order?.customerName || qrData?.customerName) && (
              <div className="bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg">👤</span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Customer</p>
                  <p className="font-bold text-blue-800 text-sm">{order?.customerName ?? qrData?.customerName}</p>
                  {(order?.customerPhone ?? qrData?.customerPhone) && (
                    <p className="text-blue-500 text-xs mt-0.5">+91 {(order?.customerPhone ?? qrData?.customerPhone)?.replace(/(\d{5})(\d{5})/, "$1 $2")}</p>
                  )}
                </div>
              </div>
            )}
            {!(order?.customerName || qrData?.customerName) && (
              <div className="bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg">👤</span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Customer</p>
                  <p className="font-medium text-gray-500 text-sm">Guest Shopper</p>
                  <p className="text-gray-400 text-xs mt-0.5">No profile linked</p>
                </div>
              </div>
            )}

            <div className="bg-green-50 border border-green-100 rounded-2xl px-4 py-3 text-center">
              <p className="text-green-700 font-semibold text-sm">Order ID: {order?.id ?? qrData?.orderId}</p>
              <p className="text-green-600 font-bold text-xl mt-1">{formatCurrency(order?.total ?? qrData?.amount ?? 0)}</p>
              <p className="text-green-600 text-xs mt-0.5">{order?.paymentMethod}</p>
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl px-4 py-4 shadow-sm">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Items Purchased</p>
              <div className="space-y-1.5">
                {(order?.items ?? []).map(({ product, quantity }) => (
                  <div key={product.barcode} className="flex justify-between text-sm">
                    <span className="text-gray-600">{product.name} ×{quantity}</span>
                    <span className="font-medium">{formatCurrency(product.price * quantity)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="px-4 mt-4 space-y-2">
            <button onClick={markVerified} className="w-full bg-primary text-white rounded-2xl py-4 font-bold shadow-lg shadow-primary/25">
              Mark as Verified
            </button>
            <button onClick={scanAgain} className="w-full bg-gray-50 border border-gray-200 text-gray-700 rounded-2xl py-3 font-semibold text-sm flex items-center justify-center gap-2">
              <ScanLine size={16} className="text-primary" />
              Scan Next Customer
            </button>
          </div>
        </div>
      )}

      {scanState === "spot_check" && order && (
        <div className="absolute inset-0 bg-white z-30 overflow-y-auto pb-8">
          <div className="bg-amber-500 px-5 pt-14 pb-6 text-center">
            <AlertTriangle size={52} className="text-white mx-auto mb-3" />
            <div className="bg-white/20 rounded-full px-4 py-1 inline-block mb-2">
              <p className="text-white text-sm font-bold uppercase tracking-widest">Spot Check</p>
            </div>
            <h2 className="text-white text-xl font-bold">Manual Verification Required</h2>
            <p className="text-white/80 text-sm mt-1">Please check items physically</p>
          </div>
          <div className="px-4 mt-5 space-y-3">
            {/* Customer info */}
            {order.customerName ? (
              <div className="bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg">👤</span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Customer</p>
                  <p className="font-bold text-blue-800 text-sm">{order.customerName}</p>
                  {order.customerPhone && (
                    <p className="text-blue-500 text-xs mt-0.5">+91 {order.customerPhone.replace(/(\d{5})(\d{5})/, "$1 $2")}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg">👤</span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Customer</p>
                  <p className="font-medium text-gray-500 text-sm">Guest Shopper</p>
                </div>
              </div>
            )}
            <div className="bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3 text-center">
              <p className="text-amber-700 font-semibold text-sm">Order: {order.id}</p>
              <p className="text-amber-700 font-bold text-xl mt-1">{formatCurrency(order.total)}</p>
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl px-4 py-4 shadow-sm">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Verify These Items</p>
              {order.items.map(({ product, quantity }) => (
                <div key={product.barcode} className="flex justify-between text-sm py-1.5 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-medium text-gray-800">{product.name}</p>
                    <p className="text-xs text-gray-400">{product.weight}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-800">×{quantity}</p>
                    <p className="text-xs text-primary font-medium">{formatCurrency(product.price * quantity)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="px-4 mt-4 space-y-2">
            <button onClick={markVerified} className="w-full bg-primary text-white rounded-2xl py-4 font-bold shadow-lg shadow-primary/25">
              Items Match — Confirm & Allow
            </button>
            <button onClick={flagIssue} className="w-full bg-red-50 border border-red-100 text-red-600 rounded-2xl py-3 font-semibold text-sm">
              Flag Discrepancy
            </button>
          </div>
        </div>
      )}

      {scanState === "invalid" && (
        <div className="absolute inset-0 bg-white z-30 flex flex-col">
          <div className="bg-red-500 px-5 pt-14 pb-8 text-center">
            <XCircle size={56} className="text-white mx-auto mb-3" />
            <h2 className="text-white text-xl font-bold">INVALID OR UNPAID</h2>
            <p className="text-white/80 text-sm mt-2">This QR could not be verified</p>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center px-5 gap-4">
            <div className="bg-red-50 border border-red-100 rounded-2xl px-5 py-4 w-full text-center">
              <p className="text-red-700 font-semibold text-sm">Please direct customer to billing counter</p>
            </div>
            <button onClick={scanAgain} className="w-full bg-primary text-white rounded-2xl py-4 font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/25">
              <ScanLine size={18} />
              Try Again
            </button>
            <button onClick={flagIssue} className="w-full bg-gray-50 border border-gray-100 text-gray-600 rounded-2xl py-3 font-semibold text-sm">
              Report Issue
            </button>
          </div>
        </div>
      )}

      {scanState === "already_scanned" && (
        <div className="absolute inset-0 bg-white z-30 flex flex-col">
          <div className="bg-amber-500 px-5 pt-14 pb-8 text-center">
            <AlertTriangle size={56} className="text-white mx-auto mb-3" />
            <h2 className="text-white text-xl font-bold">ALREADY SCANNED</h2>
            <p className="text-white/80 text-sm mt-2">This QR has already been used</p>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center px-5 gap-4">
            <div className="bg-amber-50 border border-amber-100 rounded-2xl px-5 py-4 w-full">
              <p className="text-xs text-amber-600 font-semibold mb-1">First scanned at</p>
              <p className="text-amber-800 font-bold">{firstScanTime ? formatDate(firstScanTime) : "Unknown"}</p>
              <p className="text-xs text-amber-600 mt-2">This QR cannot be used again. Direct customer to the counter if unexpected.</p>
            </div>
            <button onClick={scanAgain} className="w-full bg-primary text-white rounded-2xl py-4 font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/25">
              <ScanLine size={18} />
              Scan Next Customer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
