const COLOR_MAP = {
    emerald: "bg-dauria-pine/10 text-dauria-pine border-dauria-pine/20",
    amber: "bg-dauria-blush/50 text-[#7D5252] border-dauria-rose/30",
    blue: "bg-dauria-sage/15 text-[#495749] border-dauria-sage/30",
    indigo: "bg-dauria-cream text-dauria-pine border-dauria-sage/30",
    rose: "bg-dauria-rose/15 text-[#8A4F4F] border-dauria-rose/30",
    slate: "bg-gray-100 text-gray-600 border-gray-200",
};

const STATUS_FALLBACK = {
    active: { label: "Aktif", color: "emerald" },
    suspended: { label: "Ditangguhkan", color: "rose" },
    pending: { label: "Menunggu", color: "slate" },
    courier_assigned: { label: "Kurir Ditugaskan", color: "blue" },
    in_transit: { label: "Dalam Perjalanan", color: "indigo" },
    verified: { label: "Terverifikasi", color: "emerald" },
    rejected: { label: "Ditolak", color: "rose" },
    cancelled: { label: "Dibatalkan", color: "rose" },
    open: { label: "Terbuka", color: "rose" },
    in_progress: { label: "Diproses", color: "amber" },
    resolved: { label: "Selesai", color: "emerald" },
    used: { label: "Terpakai", color: "slate" },
    expired: { label: "Kedaluwarsa", color: "rose" },
    low: { label: "Rendah", color: "slate" },
    medium: { label: "Sedang", color: "blue" },
    high: { label: "Tinggi", color: "amber" },
    critical: { label: "Prioritas", color: "rose" },
    on_the_way: { label: "Sedang Berangkat", color: "blue" },
    delivering: { label: "Sedang Diantar", color: "indigo" },
    completed: { label: "Selesai", color: "emerald" },
    assigned: { label: "Ditugaskan", color: "amber" },
    at_hub: { label: "Di Sorting Hub", color: "emerald" },
};

export default function StatusBadge({ status, label, color }) {
    const normalized = typeof status === "string" ? status.toLowerCase() : "";
    const fallback = STATUS_FALLBACK[normalized] || {
        label: status,
        color: "slate",
    };
    const finalLabel = label || fallback.label;
    const finalColor = color || fallback.color;

    return (
        <span
            className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide ${
                COLOR_MAP[finalColor] || COLOR_MAP.slate
            }`}
        >
            {finalLabel}
        </span>
    );
}
