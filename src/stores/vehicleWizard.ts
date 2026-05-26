import { create } from "zustand";

export interface VinDecodedData {
  brand: string;
  model: string;
  year: number;
  fuelType?: string;
  enginePower?: number;
  bodyType?: string;
  transmission?: string;
}

export interface ContactData {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
}

export interface InspectionData {
  hasRegistrationDoc: boolean;
  hasServiceBook: boolean;
  hasStkValid: boolean;
  hasKeys: boolean;
  hasSpareWheel: boolean;
  notes: string;
}

export interface VehicleDetails {
  brand: string;
  model: string;
  variant: string;
  year: number | null;
  mileage: number | null;
  fuelType: string;
  transmission: string;
  enginePower: number | null;
  bodyType: string;
  color: string;
  doorsCount: number | null;
  seatsCount: number | null;
  condition: string;
  city: string;
}

export interface PhotoItem {
  uri: string;
  cloudinaryUrl?: string;
  isPrimary: boolean;
}

interface VehicleWizardState {
  step: number;
  // Step 1 - VIN
  vin: string;
  vinData: VinDecodedData | null;
  // Step 2 - Contact
  contact: ContactData;
  // Step 3 - Inspection
  inspection: InspectionData;
  // Step 4 - Photos
  photos: PhotoItem[];
  // Step 5 - Details
  details: VehicleDetails;
  // Step 6 - Equipment
  equipment: string[];
  // Step 7 - Pricing
  pricing: { price: number | null; negotiable: boolean };
  // Lead prefill
  leadId: string | null;

  setStep: (step: number) => void;
  setVin: (vin: string) => void;
  setVinData: (data: VinDecodedData | null) => void;
  setContact: (data: Partial<ContactData>) => void;
  setInspection: (data: Partial<InspectionData>) => void;
  setPhotos: (photos: PhotoItem[]) => void;
  setDetails: (data: Partial<VehicleDetails>) => void;
  setEquipment: (items: string[]) => void;
  setPricing: (data: { price: number | null; negotiable: boolean }) => void;
  setLeadId: (id: string | null) => void;
  reset: () => void;
}

const initialContact: ContactData = { name: "", phone: "", email: "", address: "", city: "" };
const initialInspection: InspectionData = {
  hasRegistrationDoc: false, hasServiceBook: false, hasStkValid: false,
  hasKeys: false, hasSpareWheel: false, notes: "",
};
const initialDetails: VehicleDetails = {
  brand: "", model: "", variant: "", year: null, mileage: null,
  fuelType: "", transmission: "", enginePower: null, bodyType: "",
  color: "", doorsCount: null, seatsCount: null, condition: "", city: "",
};

export const useVehicleWizardStore = create<VehicleWizardState>((set) => ({
  step: 1,
  vin: "",
  vinData: null,
  contact: initialContact,
  inspection: initialInspection,
  photos: [],
  details: initialDetails,
  equipment: [],
  pricing: { price: null, negotiable: true },
  leadId: null,

  setStep: (step) => set({ step }),
  setVin: (vin) => set({ vin }),
  setVinData: (vinData) => set({ vinData }),
  setContact: (data) => set((s) => ({ contact: { ...s.contact, ...data } })),
  setInspection: (data) => set((s) => ({ inspection: { ...s.inspection, ...data } })),
  setPhotos: (photos) => set({ photos }),
  setDetails: (data) => set((s) => ({ details: { ...s.details, ...data } })),
  setEquipment: (equipment) => set({ equipment }),
  setPricing: (pricing) => set({ pricing }),
  setLeadId: (leadId) => set({ leadId }),
  reset: () => set({
    step: 1, vin: "", vinData: null, contact: initialContact,
    inspection: initialInspection, photos: [], details: initialDetails,
    equipment: [], pricing: { price: null, negotiable: true }, leadId: null,
  }),
}));
