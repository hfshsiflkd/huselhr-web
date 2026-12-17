/**
 * Нэвтрэлтийн (OTP) тохиргоо. Mock нэвтрэлт ба UI (тоолуур, үлдсэн оролдлого) хоёулаа эндээс уншина.
 * Backend-ийн бодит утга өөр байвал энд нэг газар солино (API хариуны expiresIn, resendIn нь давуу).
 */
export const authConfig = {
  otp: {
    /** Кодын оронгийн тоо (OtpInput). */
    codeLength: 6,
    /** Кодын хүчинтэй хугацаа, секунд (5 мин). */
    ttlSeconds: 5 * 60,
    /** Буруу оруулах дээд тоо. Дууссаны дараа түр хаана. */
    maxAttempts: 5,
    /** Түр хаалтын хугацаа, секунд (15 мин). */
    lockSeconds: 15 * 60,
    /** Дахин илгээх хүртэлх хугацаа, секунд. */
    resendSeconds: 60,
  },
  session: {
    /** httpOnly, SameSite=Lax session cookie. Frontend токен хадгалахгүй. */
    cookieName: "hr_session",
    /** Mock session-ийн хугацаа, секунд (7 хоног). */
    maxAgeSeconds: 7 * 24 * 60 * 60,
  },
  mock: {
    /**
     * Зөвхөн mock: энэ дугаараар нэвтэрвэл админ session үүснэ (админ нэвтрэх цонх design-д байхгүй, D-004).
     * Бодит дугаар биш.
     */
    adminPhone: "00000000",
  },
} as const;
