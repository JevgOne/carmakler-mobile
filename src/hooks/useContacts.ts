import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { contactsApi } from "../api/contacts";

export function useContacts(search?: string, type?: string) {
  return useQuery({
    queryKey: ["broker", "contacts", search, type],
    queryFn: () => contactsApi.getContacts(search, type),
  });
}

export function useContactDetail(id: string) {
  return useQuery({
    queryKey: ["broker", "contact", id],
    queryFn: () => contactsApi.getContact(id),
    enabled: !!id,
  });
}

export function useCreateContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: contactsApi.createContact,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["broker", "contacts"] });
    },
  });
}
