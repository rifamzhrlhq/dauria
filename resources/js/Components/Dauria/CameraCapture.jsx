import { useEffect, useRef, useState } from "react";

export default function CameraCapture({ onCapture, onClose }) {
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const [error, setError] = useState(null);
    const [captured, setCaptured] = useState(null);
    const [starting, setStarting] = useState(true);

    useEffect(() => {
        let mounted = true;
        const start = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: { ideal: "environment" } },
                    audio: false,
                });
                if (!mounted) {
                    stream.getTracks().forEach((t) => t.stop());
                    return;
                }
                streamRef.current = stream;
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await videoRef.current.play();
                }
                setStarting(false);
            } catch (e) {
                if (!mounted) return;
                setStarting(false);
                setError(
                    e.name === "NotAllowedError"
                        ? "Izin kamera ditolak. Gunakan 'Pilih dari Galeri'."
                        : e.name === "NotFoundError"
                        ? "Kamera tidak ditemukan di perangkat ini."
                        : `Tidak dapat mengakses kamera: ${e.message}`
                );
            }
        };
        if (!navigator.mediaDevices?.getUserMedia) {
            setStarting(false);
            setError("Browser tidak mendukung akses kamera.");
        } else {
            start();
        }
        return () => {
            mounted = false;
            streamRef.current?.getTracks().forEach((t) => t.stop());
        };
    }, []);

    const takePhoto = () => {
        const video = videoRef.current;
        if (!video) return;
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext("2d").drawImage(video, 0, 0);
        canvas.toBlob((blob) => {
            if (!blob) return;
            const file = new File([blob], `camera-${Date.now()}.jpg`, { type: "image/jpeg" });
            setCaptured({ file, url: URL.createObjectURL(blob) });
        }, "image/jpeg", 0.9);
    };

    const retake = () => {
        if (captured?.url) URL.revokeObjectURL(captured.url);
        setCaptured(null);
    };

    const confirm = () => {
        if (captured) onCapture(captured.file);
    };

    const close = () => {
        if (captured?.url) URL.revokeObjectURL(captured.url);
        onClose?.();
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4" onClick={close}>
            <div className="w-full max-w-md rounded-2xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
                <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-base font-bold text-dauria-pine">Ambil Foto</h3>
                    <button onClick={close} className="rounded-lg p-1 text-gray-400 hover:bg-gray-100">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                {error ? (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
                ) : captured ? (
                    <img src={captured.url} alt="Preview" className="w-full rounded-xl" />
                ) : (
                    <video ref={videoRef} playsInline muted className="w-full rounded-xl bg-black" />
                )}
                <div className="mt-4 flex gap-2">
                    {!error && !captured && (
                        <button
                            onClick={takePhoto}
                            disabled={starting}
                            className="flex-1 rounded-xl bg-dauria-pine px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                        >
                            {starting ? "Menyiapkan kamera…" : "Ambil Foto"}
                        </button>
                    )}
                    {captured && (
                        <>
                            <button onClick={retake} className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600">
                                Ulangi
                            </button>
                            <button onClick={confirm} className="flex-1 rounded-xl bg-dauria-pine px-4 py-2.5 text-sm font-semibold text-white">
                                Gunakan Foto
                            </button>
                        </>
                    )}
                    {error && (
                        <button onClick={close} className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600">
                            Tutup
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}