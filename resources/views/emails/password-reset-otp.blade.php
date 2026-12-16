<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset Password — Dauria</title>
</head>

<body
    style="margin:0;padding:0;background-color:#f7f5ef;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f2937;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
        style="background-color:#f7f5ef;padding:32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
                    style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;">
                    {{-- Header --}}
                    <tr>
                        <td style="background-color:#2c4937;padding:28px 32px;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td>
                                        <span
                                            style="display:inline-block;width:36px;height:36px;border-radius:10px;background-color:rgba(255,255,255,0.15);color:#ffffff;font-weight:700;font-size:14px;text-align:center;line-height:36px;vertical-align:middle;">D</span>
                                        <span
                                            style="color:#ffffff;font-size:16px;font-weight:700;margin-left:10px;vertical-align:middle;">Dauria</span>
                                        <span
                                            style="display:inline-block;margin-left:8px;padding:2px 8px;border-radius:6px;background-color:rgba(255,255,255,0.12);color:rgba(255,255,255,0.85);font-size:10px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;vertical-align:middle;">Keamanan</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    {{-- Body --}}
                    <tr>
                        <td style="padding:32px;">
                            <h1 style="margin:0 0 8px 0;font-size:20px;font-weight:700;color:#2c4937;">
                                Reset Password Anda
                            </h1>
                            <p style="margin:0 0 20px 0;font-size:14px;line-height:1.6;color:#6b7280;">
                                Halo <strong style="color:#1f2937;">{{ $recipientName }}</strong>,
                                kami menerima permintaan untuk mengatur ulang password akun Dauria Anda.
                                Gunakan kode OTP berikut:
                            </p>

                            {{-- OTP Box --}}
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
                                style="margin:0 0 12px 0;">
                                <tr>
                                    <td align="center"
                                        style="background-color:#f7f5ef;border:1px dashed #d1d5db;border-radius:12px;padding:20px 16px;">
                                        <div
                                            style="font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#9ca3af;margin-bottom:8px;">
                                            Kode OTP
                                        </div>
                                        <div
                                            style="font-size:32px;font-weight:700;letter-spacing:0.35em;color:#2c4937;font-family:'Courier New',Courier,monospace;-webkit-user-select:all;user-select:all;cursor:pointer;">
                                            {{ $code }}</div>
                                        <div style="margin-top:10px;font-size:12px;color:#9ca3af;">
                                            Klik dua kali (atau tekan lama) pada kode untuk menyalin
                                        </div>
                                    </td>
                                </tr>
                            </table>

                            <!-- @isset($verifyUrl)
                                <table role="presentation" cellspacing="0" cellpadding="0" border="0"
                                    style="margin:0 0 20px 0;">
                                    <tr>
                                        <td style="border-radius:10px;background-color:#2c4937;">
                                            <a href="{{ $verifyUrl }}"
                                                style="display:inline-block;padding:11px 20px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">
                                                Buka halaman verifikasi
                                            </a>
                                        </td>
                                    </tr>
                                </table>
                            @endisset -->

                            <p style="margin:0 0 12px 0;font-size:14px;line-height:1.6;color:#6b7280;">
                                Kode ini berlaku selama <strong style="color:#1f2937;">{{ $expiresInMinutes }}
                                    menit</strong>.
                                Jangan bagikan kode ini kepada siapa pun, termasuk pihak Dauria.
                            </p>

                            <div
                                style="margin:20px 0;padding:14px 16px;background-color:#fef3f2;border-left:3px solid #f97066;border-radius:8px;">
                                <p style="margin:0;font-size:13px;line-height:1.5;color:#b42318;">
                                    Jika Anda tidak meminta reset password, abaikan email ini.
                                    Password Anda tidak akan berubah tanpa verifikasi kode di atas.
                                </p>
                            </div>
                        </td>
                    </tr>

                    {{-- Footer --}}
                    <tr>
                        <td style="padding:20px 32px;background-color:#f9fafb;border-top:1px solid #e5e7eb;">
                            <p style="margin:0;font-size:12px;line-height:1.5;color:#9ca3af;">
                                © {{ date('Y') }} Dauria — Logistik sirkular tekstil berbasis digital.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>

</html>