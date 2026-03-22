import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Role } from "../backend";
import { useActor } from "./useActor";

export function useListChats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["chats"],
    queryFn: async () => {
      if (!actor) return [];
      const chats = await actor.listChats();
      return [...chats].sort(
        (a, b) => Number(b.createdAt) - Number(a.createdAt),
      );
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMessages(chatId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["messages", chatId?.toString()],
    queryFn: async () => {
      if (!actor || chatId === null) return [];
      return actor.getChatMessages(chatId);
    },
    enabled: !!actor && !isFetching && chatId !== null,
  });
}

export function useCreateChat() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (title: string) => {
      if (!actor) throw new Error("No actor");
      return actor.createChat(title);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chats"] });
    },
  });
}

export function useAddMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      chatId,
      role,
      content,
    }: { chatId: bigint; role: Role; content: string }) => {
      if (!actor) throw new Error("No actor");
      return actor.addMessage(chatId, role, content);
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({
        queryKey: ["messages", vars.chatId.toString()],
      });
    },
  });
}

export function useDeleteChat() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (chatId: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteChat(chatId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chats"] });
    },
  });
}
