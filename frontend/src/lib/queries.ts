import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import { auth } from './auth';
import type { AuthResponse, Conversation, Match, Message, Review, SessionInfo, User } from '@/types';

export function useMe() {
  return useQuery<User>({
    queryKey: ['me'],
    queryFn: async () => (await api.get<User>('/users/me')).data,
    enabled: auth.isAuthed(),
    retry: false,
  });
}

export function useUser(id: string | undefined) {
  return useQuery<User>({
    queryKey: ['user', id],
    queryFn: async () => (await api.get<User>(`/users/${id}`)).data,
    enabled: !!id,
  });
}

export function useAllUsers(q?: string) {
  return useQuery<User[]>({
    queryKey: ['users', q ?? ''],
    queryFn: async () => (await api.get<User[]>('/users', { params: q ? { q } : undefined })).data,
  });
}

export function useSuggestions() {
  return useQuery<User[]>({
    queryKey: ['suggestions'],
    queryFn: async () => (await api.get<User[]>('/users/matches/suggestions')).data,
    enabled: auth.isAuthed(),
  });
}

export function useMatches() {
  return useQuery<Match[]>({
    queryKey: ['matches'],
    queryFn: async () => (await api.get<Match[]>('/matches')).data,
    enabled: auth.isAuthed(),
    refetchInterval: 5000, // poll for incoming calls + new matches
  });
}

export function useReviews(userId: string | undefined) {
  return useQuery<Review[]>({
    queryKey: ['reviews', userId],
    queryFn: async () => (await api.get<Review[]>(`/reviews/${userId}`)).data,
    enabled: !!userId,
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { email: string; password: string }) => {
      const { data } = await api.post<AuthResponse>('/auth/login', vars);
      auth.set(data.token);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me'] }),
  });
}

export function useRegister() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { name: string; email: string; password: string }) => {
      const { data } = await api.post<AuthResponse>('/auth/register', vars);
      auth.set(data.token);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me'] }),
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: Partial<Pick<User, 'name' | 'bio' | 'skillsToTeach' | 'skillsToLearn'>>) => {
      const { data } = await api.put<User>('/users/me', vars);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me'] }),
  });
}

export function useUpdateSkills() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { skillsToTeach: string[]; skillsToLearn: string[] }) => {
      const { data } = await api.put<User>('/users/me/skills', vars);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me'] }),
  });
}

export function useSendMatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { receiver: string; skillOfferedBySender: string; skillOfferedByReceiver: string }) => {
      const { data } = await api.post<Match>('/matches/request', vars);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['matches'] }),
  });
}

export function useRespondMatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { id: string; status: 'accepted' | 'rejected' }) => {
      const { data } = await api.put<Match>(`/matches/${vars.id}/respond`, { status: vars.status });
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['matches'] }),
  });
}

export function useStartSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (matchId: string) => {
      const { data } = await api.post<SessionInfo>(`/matches/${matchId}/session`);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['matches'] }),
  });
}

export function useConversations() {
  return useQuery<Conversation[]>({
    queryKey: ['conversations'],
    queryFn: async () => (await api.get<Conversation[]>('/messages/conversations')).data,
    enabled: auth.isAuthed(),
    refetchInterval: 5000, // poll every 5 s for new messages
  });
}

export function useMessages(matchId: string | null) {
  return useQuery<Message[]>({
    queryKey: ['messages', matchId],
    queryFn: async () => (await api.get<Message[]>(`/messages/conversations/${matchId}`)).data,
    enabled: !!matchId,
    refetchInterval: 3000, // poll every 3 s for new messages in active thread
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { matchId: string; text: string }) => {
      const { data } = await api.post<Message>(`/messages/conversations/${vars.matchId}`, { text: vars.text });
      return data;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['messages', vars.matchId] });
      qc.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}

export function useCreateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { reviewed: string; rating: number; comment?: string }) => {
      const { data } = await api.post<Review>('/reviews', vars);
      return data;
    },
    onSuccess: (_d, vars) => qc.invalidateQueries({ queryKey: ['reviews', vars.reviewed] }),
  });
}
