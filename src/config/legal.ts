/**
 * Гэрээ, нууцлалын бодлогын хувилбар ба хүчинтэй огноо (Pub-Contracts, Pub-Privacy, бүртгэлийн зөвшөөрөл).
 * `[..]` орлуулагчийг бодит утгаар солихгүй: хуульчаар батлуулсны дараа энд л солино.
 */
export interface ContractTerms {
  /** Хуудасны зангуу: `/contracts#employer`. */
  id: "employer" | "seeker" | "special";
  title: string;
  /** Хувилбарын код (`EmployerOrg.contract.contractCode`). */
  code: string;
  effectiveDate: string;
  terms: readonly string[];
}

export const LEGAL_EFFECTIVE_DATE = "[ХҮЧИНТЭЙ ОГНОО]";

export const contracts: readonly ContractTerms[] = [
  {
    id: "employer",
    title: "Ажил олгогчийн хөдөлмөр зуучлалын гэрээ",
    code: "АОХЗГ-1.0",
    effectiveDate: LEGAL_EFFECTIVE_DATE,
    terms: [
      "Зар байршуулах үйлчилгээг ажлын байр тус бүрээр үзүүлнэ. Горилогчийн сангаас хайх эрхийг байгууллагад хугацаагаар олгоно.",
      "Шинэ байгууллага анх захиалга өгөхөд зуучлалын ажилтан холбогдож байгууллагыг баталгаажуулна. Баталгаажсаны дараа зар нийтлэгдэнэ.",
      "Зар нийтлэгдсэн өдрөөс 30 хоног хүчинтэй. Ажилтнаа авмагц самбартаа мэдэгдэхэд зар хаагдана.",
      "30 дахь хоногт ажилтнаа аваагүй бол зар дахин 30 хоног үнэгүй үргэлжилнэ.",
      "Нээлтийн хугацаанд үйлчилгээ үнэгүй. Төлбөртэй болох тухай 1 сарын өмнө мэдэгдэнэ.",
      "Ажил горилогчийн мэдээллийг зөвхөн ажилтан сонгох зорилгоор ашиглаж, бусдад дамжуулахгүй.",
    ],
  },
  {
    id: "seeker",
    title: "Ажил горилогчийн хөдөлмөр зуучлалын гэрээ",
    code: "АГХЗГ-1.0",
    effectiveDate: LEGAL_EFFECTIVE_DATE,
    terms: [
      "Анкет бөглөсөн өдрөөс 30 хоног хүчинтэй. Самбараасаа сунгаж болно.",
      "Горилогчийн санд оруулахаар сонгосон бол анкетыг «ХҮСЭЛ HR»-тай гэрээ байгуулсан ажил олгогчид харуулна.",
      "Ердийн зуучлалд ажил горилогчоос төлбөр авахгүй.",
      "Ажилд орох эсэх, нөхцлийг та өөрөө шийднэ.",
      "Анкетаа өөрөө засаж, идэвхгүй болгож, устгаж болно.",
      "Регистрийн дугаар, чатын хаягийг зөвхөн зуучлалын ажилтан харна.",
    ],
  },
  {
    id: "special",
    title: "Хөдөлмөр зуучлалын тусгай үйлчилгээний гэрээ",
    code: "ХЗТҮГ-1.0",
    effectiveDate: LEGAL_EFFECTIVE_DATE,
    terms: [
      "Нэр, байгууллагын мэдээлэл сайтад нийтлэгдэхгүй.",
      "Хоёр тал зөвшөөрсөн тохиолдолд л уулзуулна.",
      "Үйлчилгээ нэмэлт төлбөртэй. Хүсэлт 30 хоног хүчинтэй.",
    ],
  },
];

export function contractById(id: ContractTerms["id"]): ContractTerms {
  const contract = contracts.find((item) => item.id === id);
  if (!contract) throw new Error(`Unknown contract: ${id}`);
  return contract;
}

/** Нууцлалын бодлого (Pub-Privacy). */
export const privacyPolicy = {
  version: "[ХУВИЛБАР]",
  effectiveDate: LEGAL_EFFECTIVE_DATE,
} as const;

/** Pub-Contracts-ын «ноорог» мэдэгдэл. Хуульчаар батлуулсны дараа `null` болгоно. */
export const legalDraftNotice: { title: string; text: string } | null = {
  title: "Хуульчийн хяналт хүлээгдэж байна",
  text: "Доорх нөхцөлүүд нь ноорог. [АЛБАН ЁСНЫ НЭР], [РЕГИСТР], [ХАЯГ]-ийг нөхөж, хуульчаар батлуулсны дараа нийтэлнэ.",
};

/** ХҮСЭЛ HR-ийн холбоо барих мэдээлэл: Pub-About, хөл, нууцлал, Sys-500, Sys-Maintenance, Dlg-Login-ийн түр хаалт. */
export const contactInfo = {
  email: "[ИМЭЙЛ]",
  phone: "[УТАС]",
  facebook: "[FACEBOOK ХАЯГ]",
  address: "[ХАЯГ], Улаанбаатар хот",
} as const;
