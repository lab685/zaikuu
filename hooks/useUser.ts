import { useQuery } from "@tanstack/react-query";
import { getUserById } from "@/clients/userClient";

export function useUserById() {
  return useQuery({
    queryKey: ["user"],
    queryFn: getUserById,
  });
}
