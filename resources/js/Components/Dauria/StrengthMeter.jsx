import { useMemo, useRef } from "react";

const LEVELS = {
    1: { label: "Lemah", bar: "bg-rose-400", text: "text-rose-500" },
    2: { label: "Sedang", bar: "bg-amber-400", text: "text-amber-600" },
    3: { label: "Kuat", bar: "bg-emerald-500", text: "text-emerald-600" },
};

function getScore(password) {
    if (!password) return 0;
    if (password.length < 8) return 1;

    const hasLetter = /[A-Za-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSymbol = /[^A-Za-z0-9]/.test(password);
    const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);

    let score = 1;
    if ((hasLetter && hasNumber) || hasMixedCase) score = 2;
    if (
        hasLetter &&
        hasNumber &&
        (hasSymbol || hasMixedCase || password.length >= 12)
    ) {
        score = 3;
    }
    return score;
}

export default function StrengthMeter({ password }) {
    const score = useMemo(() => getScore(password), [password]);
    const hasValue = score > 0;

    // simpan level terakhir supaya label bisa fade-out, bukan hilang mendadak
    const lastScore = useRef(1);
    if (hasValue) lastScore.current = score;

    const level = LEVELS[hasValue ? score : lastScore.current];
    const lengthOk = (password || "").length >= 8;

    return (
        <div className="mt-1.5">
            <div className="flex items-center gap-1.5">
                {[0, 1, 2].map((i) => (
                    <span
                        key={i}
                        className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200"
                    >
                        <span
                            className={`block h-full w-full origin-left rounded-full transition-all duration-500 ease-out ${
                                level.bar
                            } ${
                                hasValue && i < score
                                    ? "scale-x-100 opacity-100"
                                    : "scale-x-0 opacity-0"
                            }`}
                        />
                    </span>
                ))}
            </div>

            <div className="mt-1 flex h-4 items-center justify-between">
                <span
                    className={`text-[11px] font-semibold transition-all duration-300 ${
                        level.text
                    } ${hasValue ? "opacity-100" : "opacity-0"}`}
                >
                    {level.label}
                </span>
                <span
                    className={`text-[11px] transition-all duration-300 ${
                        lengthOk ? "text-emerald-600" : "text-dauria-sage"
                    } ${hasValue ? "opacity-100" : "opacity-0"}`}
                >
                    {lengthOk
                        ? "Minimal 8 karakter terpenuhi"
                        : "Minimal 8 karakter"}
                </span>
            </div>
        </div>
    );
}