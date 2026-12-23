import { useEffect, useRef, useState } from "react";
import L from "leaflet";

function pickupIcon({ order, isCurrent }) {
    const bg = isCurrent ? "#d97706" : "#2c4937";
    return L.divIcon({
        className: "dauria-map-marker",
        html: `<div style="background:${bg};color:#fff;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.25)">${order}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
    });
}

function hubIcon() {
    return L.divIcon({
        className: "dauria-map-marker",
        html: `<div style="background:#2c4937;color:#fff;width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.25)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/>
            </svg>
        </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
    });
}

function courierIcon() {
    return L.divIcon({
        className: "dauria-map-marker",
        html: `<div style="background:#2c4937;color:#fff;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.3)">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z"/>
                <circle cx="5.5" cy="18.5" r="2.5"/>
                <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
        </div>`,
        iconSize: [38, 38],
        iconAnchor: [19, 19],
    });
}

export default function LeafletMap({ map, className = "" }) {
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const courierMarkerRef = useRef(null);
    const waypointMarkersRef = useRef([]);
    const hubMarkerRef = useRef(null);
    const polylineRef = useRef(null);

    const [locating, setLocating] = useState(false);
    const [locateMessage, setLocateMessage] = useState(null);

    useEffect(() => {
        if (!containerRef.current || mapRef.current) return;

        const instance = L.map(containerRef.current, {
            zoomControl: true,
            scrollWheelZoom: true,
            wheelDebounceTime: 30,
            wheelPxPerZoomLevel: 100,
            zoomAnimation: true,
            fadeAnimation: true,
            markerZoomAnimation: true,
        }).setView([-6.2088, 106.8456], 13);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "© OpenStreetMap",
            maxZoom: 19,
        }).addTo(instance);

        mapRef.current = instance;

        setTimeout(() => instance.invalidateSize(), 100);

        return () => {
            instance.remove();
            mapRef.current = null;
            waypointMarkersRef.current = [];
            courierMarkerRef.current = null;
            hubMarkerRef.current = null;
            polylineRef.current = null;
        };
    }, []);

    // Sinkronkan marker dari props
    useEffect(() => {
        const instance = mapRef.current;
        if (!instance || !map) return;

        const bounds = [];

        waypointMarkersRef.current.forEach((m) => instance.removeLayer(m));
        waypointMarkersRef.current = [];

        (map.waypoints || []).forEach((w) => {
            if (w.lat == null || w.lng == null) return;

            const marker = L.marker([w.lat, w.lng], {
                icon: pickupIcon({ order: w.order, isCurrent: w.isCurrent }),
            }).addTo(instance);

            marker.bindPopup(`
                <div style="min-width:180px;font-family:sans-serif">
                    <div style="font-weight:700;font-size:13px">${w.consumerName || "Konsumen"}</div>
                    <div style="font-size:11px;color:#666;margin-top:2px">${w.submissionCode}</div>
                    <div style="font-size:12px;margin-top:4px">${w.address || ""}</div>
                    <div style="font-size:11px;color:#666;margin-top:4px">Estimasi: ${w.weightKg} kg</div>
                    <div style="font-size:11px;color:#2c4937;margin-top:4px;font-weight:600">Status: ${w.statusLabel}</div>
                </div>
            `);

            waypointMarkersRef.current.push(marker);
            bounds.push([w.lat, w.lng]);
        });

        if (map.destination?.lat != null && map.destination?.lng != null) {
            if (hubMarkerRef.current) instance.removeLayer(hubMarkerRef.current);
            hubMarkerRef.current = L.marker(
                [map.destination.lat, map.destination.lng],
                { icon: hubIcon() },
            ).addTo(instance);

            hubMarkerRef.current.bindPopup(`
                <div style="min-width:180px;font-family:sans-serif">
                    <div style="font-weight:700;font-size:13px">${map.destination.name}</div>
                    <div style="font-size:12px;margin-top:4px">${map.destination.address || ""}</div>
                </div>
            `);

            bounds.push([map.destination.lat, map.destination.lng]);
        }

        if (map.courier?.hasLocation && !courierMarkerRef.current) {
            courierMarkerRef.current = L.marker(
                [map.courier.lat, map.courier.lng],
                { icon: courierIcon(), zIndexOffset: 1000 },
            ).addTo(instance);
        }

        if (polylineRef.current) instance.removeLayer(polylineRef.current);

        const points = [];
        if (map.courier?.hasLocation) points.push([map.courier.lat, map.courier.lng]);
        (map.waypoints || []).forEach((w) => {
            if (w.lat != null && w.lng != null) points.push([w.lat, w.lng]);
        });
        if (map.destination?.lat != null) points.push([map.destination.lat, map.destination.lng]);

        if (points.length >= 2) {
            polylineRef.current = L.polyline(points, {
                color: "#2c4937",
                weight: 3,
                opacity: 0.5,
                dashArray: "8 8",
            }).addTo(instance);
        }

        if (bounds.length > 0) {
            instance.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
        }
    }, [map]);

    // Update live posisi kurir via GPS
    useEffect(() => {
        if (!navigator.geolocation) return;

        const watchId = navigator.geolocation.watchPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                if (!mapRef.current) return;

                if (!courierMarkerRef.current) {
                    courierMarkerRef.current = L.marker([latitude, longitude], {
                        icon: courierIcon(),
                        zIndexOffset: 1000,
                    }).addTo(mapRef.current);
                } else {
                    courierMarkerRef.current.setLatLng([latitude, longitude]);
                }
            },
            () => {},
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 },
        );

        return () => navigator.geolocation.clearWatch(watchId);
    }, []);

    const locateMe = (e) => {
        e?.preventDefault?.();
        e?.stopPropagation?.();

        if (!navigator.geolocation) {
            setLocateMessage("Browser tidak mendukung geolocation.");
            return;
        }

        // Cek secure context — geolocation butuh HTTPS atau localhost
        if (typeof window !== "undefined" && !window.isSecureContext) {
            setLocateMessage(
                "GPS hanya bekerja di HTTPS atau localhost. Buka aplikasi via http://localhost atau HTTPS."
            );
            return;
        }

        setLocating(true);
        setLocateMessage(null);

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                const instance = mapRef.current;

                if (instance) {
                    instance.invalidateSize();
                    instance.setView([latitude, longitude], 17, { animate: true });

                    if (!courierMarkerRef.current) {
                        courierMarkerRef.current = L.marker(
                            [latitude, longitude],
                            { icon: courierIcon(), zIndexOffset: 1000 },
                        ).addTo(instance);
                    } else {
                        courierMarkerRef.current.setLatLng([latitude, longitude]);
                    }

                    courierMarkerRef.current
                        .bindPopup("Lokasi Anda saat ini")
                        .openPopup();
                }

                setLocating(false);
            },
            (err) => {
                setLocating(false);
                const messages = {
                    1: "Izin lokasi ditolak. Aktifkan izin lokasi di pengaturan browser.",
                    2: "Lokasi tidak tersedia (sinyal GPS lemah).",
                    3: "Waktu mendeteksi lokasi habis. Coba lagi.",
                };
                setLocateMessage(messages[err.code] || "Gagal mendeteksi lokasi.");
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
        );
    };

    return (
        <div className={`relative isolate z-0 overflow-hidden ${className}`}>
            <div ref={containerRef} className="h-full w-full" />

            {locateMessage && (
                <div className="absolute bottom-16 right-4 z-[900] max-w-[240px] rounded-lg bg-white px-3 py-2 text-[11px] leading-relaxed text-rose-600 shadow-lg ring-1 ring-black/5">
                    {locateMessage}
                </div>
            )}

            <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={locateMe}
                disabled={locating}
                title="Tampilkan lokasi saya"
                className="absolute bottom-4 right-4 z-[900] inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-dauria-pine shadow-lg ring-1 ring-black/5 transition hover:bg-dauria-cream disabled:opacity-60"
            >
                <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                </svg>
                {locating ? "Mencari…" : "Lokasi Saya"}
            </button>
        </div>
    );
}