export default function StatCard({ title, value, unit, subtitle, accent = 'pine', icon }) {
    const accentStyles = {
        pine: 'bg-dauria-pine/10 text-dauria-pine',
        sage: 'bg-dauria-sage/15 text-[#4A584A]',
        rose: 'bg-dauria-blush/50 text-[#8A5656]',
    };

    return (
        <div className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_1px_3px_rgba(44,73,55,0.03)] transition-all hover:border-dauria-sage/30">
            <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-dauria-sage">
                    {title}
                </span>
                {icon && (
                    <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            accentStyles[accent] || accentStyles.pine
                        }`}
                    >
                        {icon}
                    </div>
                )}
            </div>

            <div className="mt-4">
                <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold tracking-tight text-dauria-pine">
                        {value}
                    </span>
                    {unit && (
                        <span className="text-xs font-medium text-dauria-sage">{unit}</span>
                    )}
                </div>
                {subtitle && (
                    <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
                )}
            </div>
        </div>
    );
}