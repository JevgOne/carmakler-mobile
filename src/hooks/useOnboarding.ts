import { useQuery, useMutation } from "@tanstack/react-query";
import { onboardingApi } from "../api/onboarding";

export function useUpdateProfile() {
  return useMutation({
    mutationFn: onboardingApi.updateProfile,
  });
}

export function useUploadDocuments() {
  return useMutation({
    mutationFn: onboardingApi.uploadDocuments,
  });
}

export function useSubmitQuiz() {
  return useMutation({
    mutationFn: onboardingApi.submitQuiz,
  });
}

export function useContract() {
  return useQuery({
    queryKey: ["onboarding", "contract"],
    queryFn: onboardingApi.getContract,
  });
}

export function useSignContract() {
  return useMutation({
    mutationFn: onboardingApi.signContract,
  });
}
