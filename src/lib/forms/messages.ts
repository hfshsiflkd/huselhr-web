/**
 * Маягтын алдааны нийтлэг текст. Client-ийн Zod схем ба mock-ийн шалгалт (`src/mocks/validate.ts`) хоёулаа эндээс
 * уншина: юу буруу, яаж засахыг монголоор.
 */
export const FORM_MSG = {
  required: "Энэ талбарыг бөглөнө үү.",
  choose: "Сонгоно уу.",
  invalidChoice: "Сонголт буруу байна.",
  phone: "Утасны дугаар 8 оронтой байна.",
  orgRegister: "Регистрийн дугаар 7 оронтой байна.",
  personRegister: "Регистрийн дугаар 2 үсэг, 8 цифрээс бүрдэнэ.",
  email: "Имэйл хаягаа зөв бичнэ үү.",
  consent: "Нөхцөлийг зөвшөөрнө үү.",
  tooLong: (max: number) => `${max} тэмдэгтээс ихгүй бичнэ үү.`,
  dateTime: "Огноо, цагаа зөв оруулна уу.",
} as const;

export const PHONE_PATTERN = /^[0-9]{8}$/;
export const ORG_REGISTER_PATTERN = /^[0-9]{7}$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
