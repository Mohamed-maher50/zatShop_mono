import { useQuery } from "@tanstack/react-query";
import { fetchUsers } from "./api";
import { QUERY_KEY_ENUM } from "@/features/dashboard/constants/query-keys";

export const useUsersQuery = (query: string) =>
  useQuery({
    queryKey: [QUERY_KEY_ENUM.USERS_KEY, query],
    queryFn: () => fetchUsers(query),
    select(data) {
      return data.data;
    },
  });
