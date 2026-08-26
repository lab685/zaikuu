import { CreateSupportTicketRequest } from "@/models/chatModels";
import { AdminSupportTicket, SupportMessage } from "@/models/database";
import {
  CreateSupportMessageRequest,
  UpdateSupportTicketRequest,
} from "@/models/request";
import { RealtimePostgresChangesPayload } from "@supabase/supabase-js";

export interface SupportTicketStats {
  total: number;
  open: number;
  in_progress: number;
  resolved: number;
  closed: number;
}

export interface ISupportClient {
  getSupportTickets: (userId: string) => Promise<AdminSupportTicket[]>;
  getSupportTicket: (ticketId: string) => Promise<AdminSupportTicket | null>;
  createSupportTicket: (
    userId: string,
    ticket: CreateSupportTicketRequest
  ) => Promise<AdminSupportTicket>;
  updateSupportTicket: (
    ticketId: string,
    updates: UpdateSupportTicketRequest
  ) => Promise<AdminSupportTicket>;
  deleteSupportTicket: (ticketId: string) => Promise<void>;
  getSupportMessages: (ticketId: string) => Promise<SupportMessage[]>;
  createSupportMessage: (
    senderId: string,
    message: CreateSupportMessageRequest
  ) => Promise<SupportMessage>;
  closeSupportTicket: (ticketId: string) => Promise<AdminSupportTicket>;
  getSupportTicketStats: (userId: string) => Promise<SupportTicketStats>;
  subscribeToSupportMessages: (
    ticketId: string,
    callback: (payload: RealtimePostgresChangesPayload<SupportMessage>) => void
  ) => () => void;
}