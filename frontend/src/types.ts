export interface User {
  _id: string;
  name: string;
  email: string;
  bio?: string;
  skillsToTeach: string[];
  skillsToLearn: string[];
  rating: number;
  reviewCount: number;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: { id: string; name: string; email: string };
}

export type MatchStatus = 'pending' | 'accepted' | 'rejected';

export interface Match {
  _id: string;
  sender: User | string;
  receiver: User | string;
  skillOfferedBySender: string;
  skillOfferedByReceiver: string;
  status: MatchStatus;
  meetingId?: string | null;
  roomUrl?: string | null;
  hostRoomUrl?: string | null;
  roomEndDate?: string | null;
  lastCallStartedBy?: string | null;
  lastCallStartedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SessionInfo {
  meetingId: string;
  roomUrl: string;
  hostRoomUrl: string;
  roomEndDate: string;
  reused: boolean;
}

export interface Conversation {
  matchId: string;
  other: { _id: string; name: string };
  skillOfferedBySender: string;
  skillOfferedByReceiver: string;
  lastMessage: { text: string; createdAt: string } | null;
  unread: number;
}

export interface Message {
  _id: string;
  match: string;
  sender: { _id: string; name: string };
  text: string;
  readBy: string[];
  createdAt: string;
}

export interface Review {
  _id: string;
  reviewer: User | string;
  reviewed: string;
  rating: number;
  comment?: string;
  createdAt: string;
}
