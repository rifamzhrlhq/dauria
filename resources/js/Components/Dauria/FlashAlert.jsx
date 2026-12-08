import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';

export default function FlashAlert() {
    const { flash } = usePage().props;
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (flash?.success || flash?.error) {
            setVisible(true);
            const timer = setTimeout(() => setVisible(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    if (!visible || (!flash?.success && !flash?.error)) {
        return null;
    }

    const isSuccess = Boolean(flash?.success);

    return (
        <div
            className={`mb-6 flex items-center justify-between rounded-xl border px-4 py-3.5 text-sm transition-all ${
                isSuccess
                    ? 'border-dauria-pine/20 bg-white text-dauria-pine shadow-sm'
                    : 'border-dauria-rose/40 bg-dauria-blush/30 text-[#7A4949] shadow-sm'
            }`}
        >
            <div className="flex items-center gap-3">
                <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isSuccess
                            ? 'bg-dauria-pine text-white'
                            : 'bg-dauria-rose text-white'
                    }`}
                >
                    {isSuccess ? '✓' : '!'}
                </span>
                <p className="font-medium">{flash.success || flash.error}</p>
            </div>

            <button
                type="button"
                onClick={() => setVisible(false)}
                className="ml-4 text-xs font-semibold text-dauria-sage hover:text-dauria-pine"
            >
                Tutup
            </button>
        </div>
    );
}