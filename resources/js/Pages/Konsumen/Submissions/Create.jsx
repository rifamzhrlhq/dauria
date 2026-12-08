import { useState, useEffect, useRef } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import KonsumenLayout from '@/Layouts/KonsumenLayout';

const getPointsPerKg = (cat) => {
    if (!cat) return 0;
    if (cat.points_per_kg != null) return Number(cat.points_per_kg);
    if (cat.base_points_per_kg != null) return Number(cat.base_points_per_kg);
    if (cat.points_per_gram != null) return Math.round(Number(cat.points_per_gram) * 1000);
    return 0;
};

const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
    if ([lat1, lon1, lat2, lon2].some((v) => v === null || v === undefined || Number.isNaN(Number(v)))) {
        return null;
    }
    const R = 6371;
    const dLat = ((Number(lat2) - Number(lat1)) * Math.PI) / 180;
    const dLon = ((Number(lon2) - Number(lon1)) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((Number(lat1) * Math.PI) / 180) *
            Math.cos((Number(lat2) * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const PICKUP_SLOTS = [
    {
        id: '09:00',
        startHour: 9,
        label: 'Sesi Pagi',
        timeRange: '09:00 - 12:00 WIB',
        desc: 'Penjemputan kurir pagi hingga siang hari',
    },
    {
        id: '13:00',
        startHour: 13,
        label: 'Sesi Siang',
        timeRange: '13:00 - 16:00 WIB',
        desc: 'Penjemputan kurir siang hingga sore hari',
    },
];

const getLocalDateString = (dateObj = new Date()) => {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const DEFAULT_COORDS = { lat: -6.9396, lng: 107.7525 };

export default function SubmissionCreate({
    consumer,
    categories = [],
    sortingHubs = [],
    deliveryMethods = [],
    minPickupWeightGrams = 3000,
    minFreePickupGrams,
    pointMultiplier = 1,
}) {
    const resolvedMinWeight = Number(minPickupWeightGrams || minFreePickupGrams || 3000);
    const minGrams = resolvedMinWeight;

    const now = new Date();
    const todayDate = getLocalDateString(now);
    const currentHour = now.getHours();

    const tomorrowObj = new Date(now);
    tomorrowObj.setDate(tomorrowObj.getDate() + 1);
    const tomorrowDate = getLocalDateString(tomorrowObj);

    const allTodaySlotsPassed = currentHour >= 13;
    const minSelectableDate = allTodaySlotsPassed ? tomorrowDate : todayDate;

    const [pickupDate, setPickupDate] = useState(minSelectableDate);
    const [pickupSlot, setPickupSlot] = useState(() => {
        if (!allTodaySlotsPassed && currentHour >= 9) {
            return '13:00';
        }
        return '09:00';
    });

    const isSlotUnavailable = (slot) => {
        if (pickupDate < todayDate) return true;
        if (pickupDate === todayDate) {
            return new Date().getHours() >= slot.startHour;
        }
        return false;
    };

    const [pickupCoords, setPickupCoords] = useState(DEFAULT_COORDS);
    const [fetchingAddress, setFetchingAddress] = useState(false);
    const [locatingPickup, setLocatingPickup] = useState(false);
    const [pickupMapStatus, setPickupMapStatus] = useState(
        'Klik pada peta, geser pin, atau gunakan GPS untuk mengisi alamat otomatis.'
    );

    const pickupMapContainerRef = useRef(null);
    const pickupMapInstanceRef = useRef(null);
    const pickupMarkerRef = useRef(null);

    const { data, setData, post, processing, errors } = useForm({
        textile_category_id: categories[0]?.id || '',
        sorting_hub_id: sortingHubs[0]?.id || '',
        estimated_weight_grams: minGrams,
        delivery_method: 'pickup',
        pickup_address: '',
        pickup_latitude: DEFAULT_COORDS.lat,
        pickup_longitude: DEFAULT_COORDS.lng,
        pickup_schedule: `${minSelectableDate} ${!allTodaySlotsPassed && currentHour >= 9 ? '13:00' : '09:00'}:00`,
        notes: '',
    });

    const [userCoords, setUserCoords] = useState(null);
    const [locatingHub, setLocatingHub] = useState(false);
    const [hubLocationMessage, setHubLocationMessage] = useState('');

    const weightGrams = Math.max(0, Number(data.estimated_weight_grams) || 0);
    const isPickupAllowed = weightGrams >= minGrams;
    const isDropoffSelected = ['self_dropoff', 'dropoff'].includes(data.delivery_method);

    const resolveAddressFromCoords = async (lat, lng) => {
        setPickupCoords({ lat, lng });
        setData((prev) => ({
            ...prev,
            pickup_latitude: Number(lat.toFixed(6)),
            pickup_longitude: Number(lng.toFixed(6)),
        }));

        setFetchingAddress(true);
        setPickupMapStatus('Mengambil detail alamat dari titik peta...');

        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=id`
            );
            const result = await response.json();

            if (result && result.display_name) {
                const coordTag = ` (Titik Peta: ${lat.toFixed(5)}, ${lng.toFixed(5)})`;
                setData((prev) => ({
                    ...prev,
                    pickup_address: `${result.display_name}${coordTag}`,
                    pickup_latitude: Number(lat.toFixed(6)),
                    pickup_longitude: Number(lng.toFixed(6)),
                }));
                setPickupMapStatus(
                    `Titik dipilih: ${lat.toFixed(5)}, ${lng.toFixed(5)} — Silakan lengkapi nomor rumah/patokan jika perlu.`
                );
            } else {
                setPickupMapStatus(`Koordinat dipilih: ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
            }
        } catch {
            setData((prev) => ({
                ...prev,
                pickup_address: prev.pickup_address || `Koordinat Lokasi: ${lat.toFixed(5)}, ${lng.toFixed(5)}`,
            }));
            setPickupMapStatus(`Koordinat dipilih: ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
        } finally {
            setFetchingAddress(false);
        }
    };

    useEffect(() => {
        if (data.delivery_method !== 'pickup' || !isPickupAllowed) {
            if (pickupMapInstanceRef.current) {
                pickupMapInstanceRef.current.remove();
                pickupMapInstanceRef.current = null;
                pickupMarkerRef.current = null;
            }
            return;
        }

        if (!pickupMapContainerRef.current || typeof window === 'undefined' || !window.L) {
            return;
        }

        if (!pickupMapInstanceRef.current) {
            const L = window.L;
            const map = L.map(pickupMapContainerRef.current).setView(
                [pickupCoords.lat, pickupCoords.lng],
                15
            );

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors',
                maxZoom: 19,
            }).addTo(map);

            const marker = L.marker([pickupCoords.lat, pickupCoords.lng], {
                draggable: true,
            }).addTo(map);

            marker.on('dragend', () => {
                const pos = marker.getLatLng();
                resolveAddressFromCoords(pos.lat, pos.lng);
            });

            map.on('click', (e) => {
                marker.setLatLng(e.latlng);
                resolveAddressFromCoords(e.latlng.lat, e.latlng.lng);
            });

            pickupMapInstanceRef.current = map;
            pickupMarkerRef.current = marker;

            setTimeout(() => {
                map.invalidateSize();
            }, 150);
        }
    }, [data.delivery_method, isPickupAllowed]);

    const detectPickupLocation = () => {
        if (!navigator.geolocation) {
            setPickupMapStatus('Browser tidak mendukung deteksi lokasi GPS.');
            return;
        }

        setLocatingPickup(true);
        setPickupMapStatus('Mendeteksi posisi GPS Anda...');

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude;
                const lng = pos.coords.longitude;
                setLocatingPickup(false);
                setUserCoords({ lat, lng });

                if (pickupMapInstanceRef.current && pickupMarkerRef.current) {
                    pickupMapInstanceRef.current.setView([lat, lng], 17);
                    pickupMarkerRef.current.setLatLng([lat, lng]);
                }

                resolveAddressFromCoords(lat, lng);
            },
            () => {
                setLocatingPickup(false);
                setPickupMapStatus(
                    'Izin GPS ditolak/nonaktif. Silakan klik langsung titik rumah Anda pada peta di bawah.'
                );
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    useEffect(() => {
        const currentNow = new Date();
        const currentToday = getLocalDateString(currentNow);
        const hourNow = currentNow.getHours();

        if (pickupDate === currentToday) {
            if (hourNow >= 13) {
                setPickupDate(tomorrowDate);
                setPickupSlot('09:00');
                return;
            }
            if (hourNow >= 9 && pickupSlot === '09:00') {
                setPickupSlot('13:00');
                return;
            }
        }

        if (pickupDate && pickupSlot) {
            setData('pickup_schedule', `${pickupDate} ${pickupSlot}:00`);
        }
    }, [pickupDate, pickupSlot]);

    useEffect(() => {
        if (!isPickupAllowed && data.delivery_method === 'pickup') {
            setData('delivery_method', 'self_dropoff');
        }
    }, [isPickupAllowed, data.delivery_method]);

    const detectNearestHub = () => {
        if (!navigator.geolocation) {
            setHubLocationMessage('Browser tidak mendukung deteksi lokasi GPS.');
            return;
        }

        setLocatingHub(true);
        setHubLocationMessage('');

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const coords = {
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                };
                setUserCoords(coords);
                setLocatingHub(false);

                if (sortingHubs.length > 0) {
                    let nearest = sortingHubs[0];
                    let shortest = Infinity;

                    sortingHubs.forEach((hub) => {
                        const dist = calculateDistanceKm(coords.lat, coords.lng, hub.latitude, hub.longitude);
                        if (dist !== null && dist < shortest) {
                            shortest = dist;
                            nearest = hub;
                        }
                    });

                    setData('sorting_hub_id', nearest.id);
                    setHubLocationMessage(
                        shortest !== Infinity
                            ? `Hub terdekat terdeteksi: ${nearest.name} (~${shortest.toFixed(1)} km dari lokasimu)`
                            : `Lokasi terdeteksi. Menampilkan ${nearest.name}.`
                    );
                }
            },
            () => {
                setLocatingHub(false);
                setHubLocationMessage('Izin lokasi tidak aktif. Silakan pilih Sorting Hub secara manual.');
            },
            { timeout: 8000 }
        );
    };

    const selectedCategory = categories.find(
        (c) => String(c.id) === String(data.textile_category_id)
    );
    const selectedHub =
        sortingHubs.find((h) => String(h.id) === String(data.sorting_hub_id)) || sortingHubs[0];
    const selectedSlotObj = PICKUP_SLOTS.find((s) => s.id === pickupSlot) || PICKUP_SLOTS[0];

    const hubQuery =
        selectedHub?.latitude && selectedHub?.longitude
            ? `${selectedHub.latitude},${selectedHub.longitude}`
            : encodeURIComponent(
                  `${selectedHub?.name || 'Dauria Sorting Hub Gedebage'}, ${selectedHub?.address || 'Jl. Soekarno Hatta No. 720, Bandung'}`
              );

    const ratePerKg = getPointsPerKg(selectedCategory);
    const estimatedPoints = Math.round(
        (weightGrams / 1000) * ratePerKg * (Number(pointMultiplier) || 1)
    );

    const mapQuery = selectedHub
        ? selectedHub.latitude && selectedHub.longitude
            ? `${selectedHub.latitude},${selectedHub.longitude}`
            : encodeURIComponent(`${selectedHub.name}, ${selectedHub.address}, ${selectedHub.city}`)
        : encodeURIComponent('Bandung, Jawa Barat');

    const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/konsumen/submissions');
    };

    return (
        <KonsumenLayout
            title="Setor Tekstil Bekas"
            subtitle="Isi detail jenis kain, perkiraan berat, dan alamat penjemputan atau pengantaran ke hub."
            actions={
                <Link
                    href="/konsumen/submissions"
                    className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-600 hover:border-dauria-pine hover:text-dauria-pine"
                >
                    ← Kembali ke Riwayat
                </Link>
            }
        >
            <Head title="Setor Tekstil - Dauria" />

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] sm:p-8 lg:col-span-7"
                >
                    {Object.keys(errors).length > 0 && (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                            <p className="font-bold">Pengajuan gagal dikirim, periksa isian berikut:</p>
                            <ul className="mt-1 list-inside list-disc space-y-0.5">
                                {Object.values(errors).map((err, idx) => (
                                    <li key={idx}>{err}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-gray-700">
                            Jenis / Kategori Tekstil
                        </label>
                        <select
                            value={data.textile_category_id}
                            onChange={(e) => setData('textile_category_id', e.target.value)}
                            className="mt-2 w-full rounded-xl border-gray-200 px-3.5 py-2.5 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                            required
                        >
                            <option value="" disabled>
                                -- Pilih Kategori Bahan --
                            </option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name} ({getPointsPerKg(cat).toLocaleString('id-ID')} pts/kg)
                                </option>
                            ))}
                        </select>
                        {selectedCategory?.description && (
                            <p className="mt-2 text-xs leading-relaxed text-dauria-sage">
                                {selectedCategory.description}
                            </p>
                        )}
                        {errors.textile_category_id && (
                            <p className="mt-1.5 text-xs text-[#8A4F4F]">{errors.textile_category_id}</p>
                        )}
                    </div>

                    <div>
                        <div className="flex items-center justify-between">
                            <label className="block text-xs font-bold text-gray-700">
                                Perkiraan Berat (gram)
                            </label>
                            <span className="rounded-lg bg-dauria-cream px-2.5 py-1 text-xs font-bold text-dauria-pine">
                                ≈ {(weightGrams / 1000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} kg
                            </span>
                        </div>
                        <input
                            type="number"
                            min="500"
                            step="100"
                            value={data.estimated_weight_grams}
                            onChange={(e) => setData('estimated_weight_grams', e.target.value)}
                            className="mt-2 w-full rounded-xl border-gray-200 px-3.5 py-2.5 text-sm font-medium focus:border-dauria-pine focus:ring-dauria-pine"
                            required
                        />
                        <p className="mt-2 text-xs text-gray-500">
                            Minimal berat {minGrams.toLocaleString('id-ID')} gram ({minGrams / 1000} kg) untuk
                            layanan penjemputan kurir.
                        </p>
                        {errors.estimated_weight_grams && (
                            <p className="mt-1.5 text-xs text-[#8A4F4F]">{errors.estimated_weight_grams}</p>
                        )}
                    </div>

                    <div className="border-t border-gray-100 pt-6">
                        <label className="block text-xs font-bold text-gray-700">
                            Metode Penyerahan
                        </label>
                        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <button
                                type="button"
                                disabled={!isPickupAllowed}
                                onClick={() => isPickupAllowed && setData('delivery_method', 'pickup')}
                                className={`rounded-2xl border p-4 text-left transition ${
                                    !isPickupAllowed
                                        ? 'cursor-not-allowed border-gray-200 bg-gray-50 opacity-60'
                                        : data.delivery_method === 'pickup'
                                        ? 'border-dauria-pine bg-dauria-cream/60 shadow-xs'
                                        : 'border-gray-200 bg-white hover:border-dauria-sage'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-dauria-pine">
                                        Dijemput Kurir
                                    </span>
                                    {!isPickupAllowed && (
                                        <span className="rounded-md bg-dauria-blush/60 px-2 py-0.5 text-[10px] font-semibold text-[#8A4F4F]">
                                            Min. {minGrams / 1000} kg
                                        </span>
                                    )}
                                </div>
                                <div className="mt-1.5 text-xs leading-relaxed text-gray-500">
                                    {isPickupAllowed
                                        ? 'Kurir menjemput gratis ke alamatmu'
                                        : 'Tidak tersedia untuk berat di bawah 3 kg'}
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => setData('delivery_method', 'self_dropoff')}
                                className={`rounded-2xl border p-4 text-left transition ${
                                    isDropoffSelected
                                        ? 'border-dauria-pine bg-dauria-cream/60 shadow-xs'
                                        : 'border-gray-200 bg-white hover:border-dauria-sage'
                                }`}
                            >
                                <div className="text-xs font-bold text-dauria-pine">
                                    Antar ke Sorting Hub
                                </div>
                                <div className="mt-1.5 text-xs leading-relaxed text-gray-500">
                                    Drop-off mandiri tanpa minimum berat
                                </div>
                            </button>
                        </div>

                        {!isPickupAllowed && (
                            <div className="mt-4 rounded-xl border border-dauria-rose/30 bg-dauria-blush/25 px-4 py-3 text-xs leading-relaxed text-[#8A4F4F]">
                                Berat setoran di bawah <strong>{minGrams / 1000} kg</strong>. Penjemputan kurir dinonaktifkan sehingga Anda wajib mengantarkan paket langsung ke <strong>Sorting Hub</strong> pilihan di bawah.
                            </div>
                        )}
                    </div>

                    {data.delivery_method === 'pickup' && isPickupAllowed && (
                        <div className="flex flex-col gap-5 rounded-2xl border border-dauria-sage/25 bg-dauria-cream/35 p-5 sm:p-6">
                            <div className="flex flex-col gap-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <label className="text-xs font-bold text-dauria-pine">
                                        Titik Lokasi Penjemputan di Peta
                                    </label>
                                    <button
                                        type="button"
                                        onClick={detectPickupLocation}
                                        disabled={locatingPickup}
                                        className="rounded-xl border border-dauria-pine/20 bg-white px-3 py-1.5 text-xs font-semibold text-dauria-pine shadow-2xs transition hover:bg-dauria-cream disabled:opacity-50"
                                    >
                                        {locatingPickup
                                            ? 'Mendeteksi GPS...'
                                            : '📍 Gunakan Lokasi Saya Saat Ini'}
                                    </button>
                                </div>

                                <p className="text-[11px] leading-relaxed text-dauria-sage">
                                    {pickupMapStatus}
                                </p>

                                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xs">
                                    <div
                                        ref={pickupMapContainerRef}
                                        className="z-0 h-60 w-full"
                                    />
                                </div>

                                <div className="flex items-center justify-between text-[11px] text-gray-500">
                                    <span>
                                        Koordinat Pin: <strong>{pickupCoords.lat.toFixed(5)}, {pickupCoords.lng.toFixed(5)}</strong>
                                    </span>
                                    {fetchingAddress && (
                                        <span className="font-medium text-dauria-pine">
                                            Memuat nama jalan...
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700">
                                    Alamat Lengkap Penjemputan
                                </label>
                                <textarea
                                    rows={3}
                                    value={data.pickup_address}
                                    onChange={(e) => setData('pickup_address', e.target.value)}
                                    placeholder="Otomatis terisi saat memilih titik di peta / GPS, atau ketik nama jalan, nomor rumah, kelurahan/kecamatan, dan patokan lokasi..."
                                    className="mt-2 w-full rounded-xl border-gray-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed focus:border-dauria-pine focus:ring-dauria-pine"
                                    required
                                />
                                {errors.pickup_address && (
                                    <p className="mt-1.5 text-xs text-[#8A4F4F]">{errors.pickup_address}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700">
                                    Tanggal Penjemputan
                                </label>
                                <input
                                    type="date"
                                    min={minSelectableDate}
                                    value={pickupDate}
                                    onChange={(e) => setPickupDate(e.target.value)}
                                    className="mt-2 w-full rounded-xl border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700">
                                    Pilih Sesi Jam Penjemputan Harian
                                </label>
                                <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {PICKUP_SLOTS.map((slot) => {
                                        const unavailable = isSlotUnavailable(slot);
                                        const active = !unavailable && pickupSlot === slot.id;

                                        return (
                                            <button
                                                key={slot.id}
                                                type="button"
                                                disabled={unavailable}
                                                onClick={() => !unavailable && setPickupSlot(slot.id)}
                                                className={`rounded-xl border p-4 text-left transition ${
                                                    unavailable
                                                        ? 'cursor-not-allowed border-gray-200 bg-gray-100/80 opacity-60'
                                                        : active
                                                        ? 'border-dauria-pine bg-white shadow-xs ring-1 ring-dauria-pine/20'
                                                        : 'border-gray-200 bg-white/80 hover:border-dauria-sage'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-xs font-bold text-dauria-pine">
                                                        {slot.label}
                                                    </span>
                                                    {unavailable ? (
                                                        <span className="rounded-full bg-gray-200 px-2 py-0.5 text-[10px] font-bold text-gray-600">
                                                            Sesi Ditutup
                                                        </span>
                                                    ) : (
                                                        <span
                                                            className={`h-3.5 w-3.5 rounded-full border ${
                                                                active
                                                                    ? 'border-4 border-dauria-pine bg-white'
                                                                    : 'border-gray-300 bg-white'
                                                            }`}
                                                        />
                                                    )}
                                                </div>
                                                <div className="mt-1 text-sm font-bold text-gray-800">
                                                    {slot.timeRange}
                                                </div>
                                                <div className="mt-1 text-[11px] text-gray-500">
                                                    {unavailable
                                                        ? 'Jadwal hari ini sudah berjalan/lewat (pilih tanggal besok)'
                                                        : slot.desc}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                                {errors.pickup_schedule && (
                                    <p className="mt-1.5 text-xs text-[#8A4F4F]">{errors.pickup_schedule}</p>
                                )}
                            </div>
                        </div>
                    )}

                    {isDropoffSelected && (
                        <div className="flex flex-col gap-5 rounded-2xl border border-dauria-sage/25 bg-dauria-cream/35 p-5 sm:p-6">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <label className="text-xs font-bold text-dauria-pine">
                                    Pilih Lokasi Sorting Hub Tujuan
                                </label>
                                <button
                                    type="button"
                                    onClick={detectNearestHub}
                                    disabled={locatingHub}
                                    className="rounded-xl border border-dauria-pine/20 bg-white px-3 py-1.5 text-xs font-semibold text-dauria-pine shadow-2xs transition hover:bg-dauria-cream"
                                >
                                    {locatingHub ? 'Mendeteksi GPS...' : '📍 Deteksi Hub Terdekat'}
                                </button>
                            </div>

                            {hubLocationMessage && (
                                <p className="text-xs font-medium text-dauria-pine">{hubLocationMessage}</p>
                            )}

                            {sortingHubs.length > 0 ? (
                                <>
                                    <select
                                        value={data.sorting_hub_id}
                                        onChange={(e) => setData('sorting_hub_id', e.target.value)}
                                        className="w-full rounded-xl border-gray-200 bg-white px-3.5 py-2.5 text-xs font-semibold focus:border-dauria-pine focus:ring-dauria-pine"
                                        required
                                    >
                                        {sortingHubs.map((hub) => {
                                            const dist = userCoords
                                                ? calculateDistanceKm(
                                                      userCoords.lat,
                                                      userCoords.lng,
                                                      hub.latitude,
                                                      hub.longitude
                                                  )
                                                : null;
                                            return (
                                                <option key={hub.id} value={hub.id}>
                                                    {hub.name} — {hub.city}
                                                    {dist !== null ? ` (~${dist.toFixed(1)} km)` : ''}
                                                </option>
                                            );
                                        })}
                                    </select>

                                    {selectedHub && (
                                        <div className="flex flex-col gap-4">
                                            <div className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="space-y-1.5">
                                                        <p className="text-sm font-bold text-dauria-pine">
                                                            {selectedHub.name}
                                                        </p>
                                                        <p className="text-xs leading-relaxed text-gray-600">
                                                            {selectedHub.address}, {selectedHub.city}
                                                        </p>
                                                        {selectedHub.operating_hours && (
                                                            <p className="pt-1 text-[11px] font-medium text-dauria-sage">
                                                                Jam Operasional: {selectedHub.operating_hours}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <a
                                                        href={externalMapUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="shrink-0 rounded-xl bg-dauria-pine px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#22392B]"
                                                    >
                                                        Rute Maps ↗
                                                    </a>
                                                </div>
                                            </div>

                                            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xs">
                                                <iframe
                                                    title={`Peta ${selectedHub?.name}`}
                                                    src={`https://maps.google.com/maps?q=${hubQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                                                    className="h-56 w-full border-0"
                                                    allow="fullscreen *; geolocation *"
                                                    allowFullScreen
                                                    loading="lazy"
                                                    referrerPolicy="no-referrer-when-downgrade"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <p className="text-xs text-dauria-sage">
                                    Belum ada data lokasi Sorting Hub aktif.
                                </p>
                            )}
                        </div>
                    )}

                    <div className="border-t border-gray-100 pt-6">
                        <label className="block text-xs font-bold text-gray-700">
                            Catatan Tambahan (Opsional)
                        </label>
                        <input
                            type="text"
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            placeholder="Contoh: 2 kantong besar pakaian dewasa dalam kondisi bersih & kering"
                            className="mt-2 w-full rounded-xl border-gray-200 px-3.5 py-2.5 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                        />
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="flex w-full items-center justify-center rounded-2xl bg-dauria-pine px-6 py-4 text-sm font-bold tracking-wide text-white shadow-sm transition hover:bg-[#22392B] active:scale-[0.99] disabled:opacity-50"
                        >
                            {processing ? 'Mengirim Pengajuan...' : 'Ajukan Setoran Tekstil'}
                        </button>
                    </div>
                </form>

                <aside className="lg:col-span-5">
                    <div className="rounded-2xl border border-dauria-pine/15 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] sm:p-8 lg:sticky lg:top-24">
                        <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-dauria-cream px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-dauria-pine">
                                Simulasi Perolehan Poin
                            </span>
                            {Number(pointMultiplier) !== 1 && (
                                <span className="rounded-full bg-dauria-blush/50 px-2.5 py-1 text-[11px] font-semibold text-dauria-pine">
                                    Rasio {Number(pointMultiplier)}x
                                </span>
                            )}
                        </div>

                        <div className="mt-6 rounded-2xl border border-dauria-sage/20 bg-dauria-cream/55 p-5">
                            <p className="text-xs font-medium text-dauria-sage">
                                Estimasi Poin Diterima
                            </p>
                            <div className="mt-2 flex items-baseline gap-2">
                                <span className="text-3xl font-bold tracking-tight text-dauria-pine sm:text-4xl">
                                    +{estimatedPoints.toLocaleString('id-ID')}
                                </span>
                                <span className="text-xs font-bold uppercase tracking-wider text-dauria-sage">
                                    pts
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 space-y-4 border-t border-gray-100 pt-6 text-xs">
                            <div className="flex items-start justify-between gap-4">
                                <span className="shrink-0 text-gray-500">Kategori Bahan</span>
                                <span className="text-right font-semibold text-gray-800">
                                    {selectedCategory?.name || '-'}
                                </span>
                            </div>
                            <div className="flex items-start justify-between gap-4">
                                <span className="shrink-0 text-gray-500">Tarif Kategori</span>
                                <span className="text-right font-semibold text-gray-800">
                                    {ratePerKg.toLocaleString('id-ID')} pts/kg
                                </span>
                            </div>
                            <div className="flex items-start justify-between gap-4">
                                <span className="shrink-0 text-gray-500">Perkiraan Berat</span>
                                <span className="text-right font-semibold text-gray-800">
                                    {weightGrams.toLocaleString('id-ID')} gram (
                                    {(weightGrams / 1000).toLocaleString('id-ID', {
                                        maximumFractionDigits: 2,
                                    })}{' '}
                                    kg)
                                </span>
                            </div>
                            <div className="flex items-start justify-between gap-4">
                                <span className="shrink-0 text-gray-500">Metode Penyerahan</span>
                                <span className="text-right font-semibold leading-relaxed text-dauria-pine">
                                    {isDropoffSelected
                                        ? `Drop-off (${selectedHub?.name || 'Sorting Hub'})`
                                        : `Dijemput Kurir (${pickupDate}, ${selectedSlotObj.timeRange})`}
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 rounded-2xl border border-gray-100 bg-dauria-cream/50 p-4 text-xs leading-relaxed text-gray-600">
                            Poin final akan dikreditkan otomatis ke akunmu setelah paket ditimbang dan lolos sortir kualitas di Sorting Hub Dauria.
                        </div>
                    </div>
                </aside>
            </div>
        </KonsumenLayout>
    );
}