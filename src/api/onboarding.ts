import { apiClient } from "./client";

// ── Types ──────────────────────────────────────────────────────────

export interface QuizQuestion {
  question: string;
  options: string[];
}

export interface QuizResult {
  score: number;
  passed: boolean;
  correctCount: number;
  totalCount: number;
}

export interface ContractData {
  html: string;
  contract: {
    title: string;
    date: string;
    sections: { heading: string; content: string }[];
  };
}

export interface OnboardingStepResult {
  user: { id: string; onboardingStep: number };
}

// ── Quiz questions (mirrors web QuizForm.tsx) ─────────────────────

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    question: "Jaká je minimální provize makléře z prodeje vozidla?",
    options: ["10 000 Kč", "15 000 Kč", "25 000 Kč", "50 000 Kč"],
  },
  {
    question: "Co je první krok před zahájením inzerce vozidla?",
    options: ["Nafocení vozidla", "Podpis makléřské smlouvy", "Zveřejnění inzerátu", "Dohoda o ceně"],
  },
  {
    question: "Kolik procent z prodejní ceny tvoří provize makléře?",
    options: ["3%", "5%", "8%", "10%"],
  },
  {
    question: "Jaký nástroj používáme pro automatické načtení údajů o vozidle?",
    options: ["GPS tracker", "VIN dekodér", "OBD scanner", "Databáze STK"],
  },
  {
    question: "Jaký je minimální počet fotek pro inzerát?",
    options: ["5", "10", "15", "20"],
  },
  {
    question: "Kdy se makléřovi vyplácí provize?",
    options: ["Při podpisu smlouvy", "Při zveřejnění inzerátu", "Po úspěšném prodeji a úhradě", "Každý měsíc"],
  },
  {
    question: "Můžete klientovi slíbit garantovaný prodej?",
    options: ["Ano, vždy", "Ano, pokud je cena reálná", "Ne, nikdy", "Ano, do 30 dnů"],
  },
  {
    question: "Co se stane s vozidlem po zadání do systému?",
    options: ["Automaticky se publikuje", "BackOffice ho schválí", "Makléř ho publikuje sám", "Nic, čeká na prodejce"],
  },
  {
    question: "Jak často byste měli informovat prodejce o stavu prodeje?",
    options: ["Nikdy", "Jednou za měsíc", "Pravidelně", "Až při prodeji"],
  },
  {
    question: "Funguje PWA aplikace offline?",
    options: ["Ne", "Ano, plně", "Jen čtení", "Jen s Wi-Fi"],
  },
];

// ── API methods ────────────────────────────────────────────────────

export const onboardingApi = {
  // Step 1: Profile
  updateProfile: (data: {
    bio?: string;
    specializations?: string;
    cities: string[];
    iban: string;
    photo?: { uri: string; name: string; type: string };
  }) => {
    const formData = new FormData();
    if (data.bio) formData.append("bio", data.bio);
    if (data.specializations) formData.append("specializations", data.specializations);
    formData.append("cities", JSON.stringify(data.cities));
    formData.append("iban", data.iban);
    if (data.photo) {
      formData.append("photo", {
        uri: data.photo.uri,
        name: data.photo.name,
        type: data.photo.type,
      } as unknown as Blob);
    }
    return apiClient.uploadPut<OnboardingStepResult>("/api/onboarding/profile", formData);
  },

  // Step 2: Documents
  uploadDocuments: (data: {
    tradeLicense: { uri: string; name: string; type: string };
    idFront: { uri: string; name: string; type: string };
    idBack: { uri: string; name: string; type: string };
  }) => {
    const formData = new FormData();
    formData.append("trade_license", {
      uri: data.tradeLicense.uri,
      name: data.tradeLicense.name,
      type: data.tradeLicense.type,
    } as unknown as Blob);
    formData.append("id_front", {
      uri: data.idFront.uri,
      name: data.idFront.name,
      type: data.idFront.type,
    } as unknown as Blob);
    formData.append("id_back", {
      uri: data.idBack.uri,
      name: data.idBack.name,
      type: data.idBack.type,
    } as unknown as Blob);
    return apiClient.upload<OnboardingStepResult>("/api/onboarding/documents", formData);
  },

  // Step 3: Quiz
  submitQuiz: (answers: { questionIndex: number; answerIndex: number }[]) =>
    apiClient.post<QuizResult>("/api/onboarding/quiz", { answers }),

  // Step 4: Contract
  getContract: () =>
    apiClient.get<ContractData>("/api/onboarding/contract"),

  signContract: (signature: string) =>
    apiClient.post<{ message: string }>("/api/onboarding/contract", { signature }),
};
