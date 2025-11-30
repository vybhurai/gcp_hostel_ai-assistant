
export enum UserRole {
  STUDENT = 'STUDENT',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  name: string;
  roomNumber: string;
  role: UserRole;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  date: string;
  description: string;
}

export enum ComplaintType {
  GENERAL = 'General',
  PERSONAL = 'Personal',
  MAINTENANCE = 'Maintenance'
}

export interface Complaint {
  id: string;
  userId: string;
  userName: string;
  roomNumber: string;
  type: ComplaintType;
  description: string;
  status: 'PENDING' | 'RESOLVED';
  timestamp: number;
}

export interface SOSAlert {
  id: string;
  userId: string;
  userName: string;
  roomNumber: string;
  timestamp: number;
  resolved: boolean;
  details?: string;
}

export interface BroadcastMessage {
  id: string;
  text: string;
  language: string;
  timestamp: number;
  senderName: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface MessMenu {
  day: DayOfWeek;
  breakfast: string;
  lunch: string;
  snacks: string;
  dinner: string;
}

export type EventCategory = 'Academic' | 'Hostel' | 'Sports' | 'Holiday';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  description: string;
  category: EventCategory;
}
