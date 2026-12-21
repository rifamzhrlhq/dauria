import { useEffect, useRef } from "react";

export default function OtpInput({
    value,
    onChange,
    hasError = false,
    isValid = false,
    length = 6,
    autoFocus = true,
}) {
    const refs = useRef([]);
    const digits = Array.from({ length }, (_, i) => value[i] || "");

    useEffect(() => {
        if (autoFocus) refs.current[0]?.focus();
    }, [autoFocus]);

    const focusAt = (i) => refs.current[i]?.focus();

    const handleChange = (index, raw) => {
        const cleaned = raw.replace(/\D/g, "");

        // autofill / paste ke satu kotak yang isinya > 1 digit
        if (cleaned.length > 1) {
            const next = cleaned.slice(0, length);
            onChange(next);
            focusAt(Math.min(next.length, length - 1));
            return;
        }

        const arr = digits.slice();
        arr[index] = cleaned;
        onChange(arr.join("").slice(0, length));
        if (cleaned && index < length - 1) focusAt(index + 1);
    };

    const handleKeyDown = (index, e) => {
        if (e.key === "Backspace" && !digits[index] && index > 0) {
            e.preventDefault();
            const arr = digits.slice();
            arr[index - 1] = "";
            onChange(arr.join("").slice(0, length));
            focusAt(index - 1);
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pasted = (e.clipboardData.getData("text") || "")
            .replace(/\D/g, "")
            .slice(0, length);
        if (!pasted) return;
        onChange(pasted);
        focusAt(Math.min(pasted.length, length - 1));
    };

    const state = hasError
        ? "border-rose-300 focus:border-rose-400 focus:ring-rose-200"
        : isValid
          ? "border-emerald-200 focus:border-emerald-300 focus:ring-emerald-100"
          : "border-gray-200 focus:border-dauria-pine focus:ring-dauria-pine/20";

    return (
        <div className="grid grid-cols-6 gap-2">
            {digits.map((digit, index) => (
                <input
                    key={index}
                    ref={(el) => (refs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    maxLength={index === 0 ? length : 1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    onFocus={(e) => e.target.select()}
                    aria-label={`Digit ke-${index + 1}`}
                    className={`h-12 w-full rounded-xl border bg-white text-center text-xl font-bold tracking-widest text-dauria-pine shadow-sm transition focus:outline-none focus:ring-2 ${state}`}
                />
            ))}
        </div>
    );
}