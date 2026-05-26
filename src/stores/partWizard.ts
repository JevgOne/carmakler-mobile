import { create } from "zustand";
import type { PartCategory, PartCondition } from "../api/parts";

export interface WizardPhoto {
  uri: string;
  cloudinaryUrl?: string;
  isPrimary: boolean;
}

interface PartWizardState {
  step: number;
  // Step 1 — Photos
  photos: WizardPhoto[];
  // Step 2 — Details
  name: string;
  category: PartCategory;
  condition: PartCondition;
  description: string;
  oemNumber: string;
  partNumber: string;
  manufacturer: string;
  compatibleBrands: string[];
  compatibleModels: string[];
  compatibleYearFrom: string;
  compatibleYearTo: string;
  universalFit: boolean;
  // Step 3 — Pricing
  price: string;
  vatIncluded: boolean;
  stock: string;
  warranty: string;
  weight: string;
  dimensions: string;

  setStep: (step: number) => void;
  setPhotos: (photos: WizardPhoto[]) => void;
  updateField: (key: string, value: unknown) => void;
  reset: () => void;
}

const initialState = {
  step: 1,
  photos: [],
  name: "",
  category: "OTHER" as PartCategory,
  condition: "USED_GOOD" as PartCondition,
  description: "",
  oemNumber: "",
  partNumber: "",
  manufacturer: "",
  compatibleBrands: [],
  compatibleModels: [],
  compatibleYearFrom: "",
  compatibleYearTo: "",
  universalFit: false,
  price: "",
  vatIncluded: true,
  stock: "1",
  warranty: "",
  weight: "",
  dimensions: "",
};

export const usePartWizardStore = create<PartWizardState>((set) => ({
  ...initialState,
  setStep: (step) => set({ step }),
  setPhotos: (photos) => set({ photos }),
  updateField: (key, value) => set((s) => ({ ...s, [key]: value })),
  reset: () => set(initialState),
}));
