import { useEffect, useRef, useState } from "react";
import { Head, router } from "@inertiajs/react";
import KurirLayout from "@/Layouts/KurirLayout";
import StatusBadge from "@/Components/Dauria/StatusBadge";

function AvailabilityToggle({ availability, disabled, onToggle }) {
    const busy = availability === "busy";
    const online = availability === "available" || busy;
    const label = disabled || busy ? "Sibuk" : online ? "Online" : "Offline";
    const dot =
        disabled || busy
            ? "bg-amber-500"
            : online
              ? "bg-emerald-500"
              : "bg-gray-300";

    return (
        <button
            type="button"
            role="switch"
            aria-checked={online}
            disabled={disabled}
            onClick={onToggle}
            title={
                disabled ? "Tidak bisa offline saat ada tugas aktif" : undefined
            }
            className={`relative flex items-center gap-2.5 rounded-full border px-1.5 py-1.5 pr-3 text-xs font-semibold transition-all ${
                disabled || busy
                    ? "cursor-not-allowed border-amber-200 bg-amber-50"
                    : online
                      ? "border-emerald-200 bg-emerald-50 hover:border-emerald-300"
                      : "border-gray-200 bg-white hover:border-dauria-pine/30"
            }`}
        >
            <span
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${dot}`}
            >
                <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
                        online ? "translate-x-[18px]" : "translate-x-[2px]"
                    }`}
                />
            </span>
            <span
                className={`${
                    disabled || busy
                        ? "text-amber-700"
                        : online
                          ? "text-emerald-700"
                          : "text-gray-500"
                }`}
            >
                {label}
            </span>
        </button>
    );
}

function StatCard({ value, label, onClick }) {
    const interactive = typeof onClick === "function";
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={!interactive}
            className={`rounded-2xl border border-gray-100 bg-white p-4 text-center shadow-[0_1px_3px_rgba(44,73,55,0.03)] transition ${
                interactive
                    ? "hover:-translate-y-0.5 hover:border-dauria-pine/20"
                    : "cursor-default"
            }`}
        >
            <div className="text-3xl font-bold text-dauria-pine">{value}</div>
            <div className="mt-0.5 text-xs font-medium text-dauria-sage">
                {label}
            </div>
        </button>
    );
}

export default function Dashboard({
    courier,
    stats,
    groups = [],
    hasActiveTasks = false,
}) {
    const [availability, setAvailability] = useState(courier.availability);
    const tasksRef = useRef(null);

    useEffect(() => {
        setAvailability(courier.availability);
    }, [courier.availability]);

    const online = availability === "available" || availability === "busy";

    useEffect(() => {
        if (!online || !navigator.geolocation) return;

        const send = () =>
            navigator.geolocation.getCurrentPosition(
                (pos) =>
                    router.patch(
                        "/kurir/location",
                        {
                            latitude: pos.coords.latitude,
                            longitude: pos.coords.longitude,
                        },
                        { preserveState: true, preserveScroll: true, only: [] },
                    ),
                () => {},
                { timeout: 10000 },
            );

        send();
        const timer = setInterval(send, 120000);
        return () => clearInterval(timer);
    }, [online]);

    const handleToggle = () => {
        if (hasActiveTasks) return;

        const next = availability === "available" ? "offline" : "available";
        setAvailability(next);

        router.patch(
            "/kurir/availability",
            {},
            {
                preserveScroll: true,
                onError: () => setAvailability(courier.availability),
            },
        );
    };

    const scrollToTasks = () => {
        tasksRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    };

    const firstName = courier.name?.split(" ")[0] || "Kurir";

    return (
        <KurirLayout
            title={`Halo, ${firstName}!`}
            subtitle="Daftar penjemputan yang ditugaskan kepada Anda hari ini."
            actions={
                <AvailabilityToggle
                    availability={availability}
                    disabled={hasActiveTasks}
                    onToggle={handleToggle}
                />
            }
        >
            <Head title="Daftar Tugas - Dauria Kurir" />

            <div className="grid grid-cols-3 gap-3">
                <StatCard
                    value={stats.assigned}
                    label="Ditugaskan"
                    onClick={scrollToTasks}
                />
                <StatCard
                    value={stats.completed}
                    label="Selesai Hari Ini"
                    onClick={() =>
                        router.get("/kurir/history", { status: "completed" })
                    }
                />
                <StatCard
                    value={stats.cancelled}
                    label="Gagal Hari Ini"
                    onClick={() =>
                        router.get("/kurir/history", { status: "cancelled" })
                    }
                />
            </div>

            <h2
                ref={tasksRef}
                className="mb-3 mt-5 scroll-mt-24 text-sm font-bold text-dauria-pine"
            >
                Tugas Penjemputan Hari Ini
            </h2>
            {groups[0]?.dateLabel && (
                <p className="mb-3 mt-1 text-xs text-dauria-sage">
                    {groups[0].dateLabel}
                </p>
            )}

            <div className="space-y-5">
                {groups.map((group) => (
                    <section key={group.key}>
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[11px] font-semibold text-dauria-sage">
                                {group.timeLabel}
                            </p>
                            <div className="flex items-center gap-2">
                                {group.canStillGrow && (
                                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
                                        Masih bisa bertambah
                                    </span>
                                )}
                                <span className="rounded-full bg-dauria-cream px-2.5 py-1 text-[11px] font-semibold text-dauria-pine">
                                    {group.count} pesanan ·{" "}
                                    {group.totalKg.toLocaleString("id-ID")} kg
                                </span>
                            </div>
                        </div>

                        {group.tasks.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-10 text-center">
                                <p className="text-sm font-semibold text-dauria-pine">
                                    Belum ada pesanan pada sesi ini
                                </p>
                                <p className="mt-1 text-xs text-dauria-sage">
                                    {group.canStillGrow
                                        ? "Pesanan baru masih dapat masuk hingga sesi dimulai."
                                        : "Tidak ada penjemputan yang dijadwalkan pada sesi ini."}
                                </p>
                            </div>
                        ) : (
                            <div className="grid gap-3 md:grid-cols-2">
                                {group.tasks.map((task) => (
                                    <article
                                        key={task.id}
                                        className="rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_1px_3px_rgba(44,73,55,0.03)] transition hover:border-dauria-pine/20"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="rounded-md bg-dauria-cream px-2 py-0.5 font-mono text-[11px] text-dauria-sage">
                                                {task.code}
                                            </span>
                                            <StatusBadge
                                                status={task.status}
                                                label={task.statusLabel}
                                            />
                                        </div>
                                        <h3 className="mt-2 text-sm font-bold text-gray-800">
                                            {task.consumerName}
                                        </h3>
                                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-gray-500">
                                            {task.address ||
                                                "Alamat belum diisi"}
                                        </p>
                                        <div className="mt-3 flex items-center justify-between">
                                            <span className="text-xs font-medium text-dauria-sage">
                                                Estimasi:{" "}
                                                {task.weightKg.toLocaleString(
                                                    "id-ID",
                                                )}{" "}
                                                kg
                                            </span>
                                            <a
                                                href={`/kurir/tasks/${task.id}`}
                                                className="rounded-lg bg-dauria-pine px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-dauria-pine/90"
                                            >
                                                Lihat Detail
                                            </a>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                ))}
            </div>
        </KurirLayout>
    );
}
