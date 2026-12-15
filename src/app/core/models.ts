export interface CourseSession {
  id: string;
  courseId: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  totalSeats: number;
  bookedSeats: number;
  availableSeats: number;
}

export interface CourseReview {
  id: string;
  courseId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
  isMine: boolean;
}

export interface CourseMaterial {
  id: string;
  courseId: string;
  title: string;
  fileName: string;
  contentType?: string;
  sizeBytes: number;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: string;
  format: string;
  instructorName: string;
  instructorTitle: string;
  priceEur: number;
  durationLabel: string;
  rating: number;
  reviewCount: number;
  accentStartHex: string;
  accentEndHex: string;
  sessions: CourseSession[];
}

export interface Booking {
  id: string;
  bookingCode: string;
  courseId: string;
  courseTitle: string;
  sessionId: string;
  sessionDateLabel: string;
  sessionLocation: string;
  participantName: string;
  participantEmail: string;
  seatCount: number;
  totalPriceEur: number;
  bookedAtLabel: string;
  status: string;
  paymentStatus: string;
  stripeSessionId: string | null;
  notes: string;
  checkedInAt?: string | null;
}

export interface AuthUser {
  token: string;
  name: string;
  email: string;
}

export interface PasskeyItem {
  id: string;
  deviceName: string;
  createdAt: string;
}

export interface AccountOverview {
  user: {
    id: string;
    name: string;
    email: string;
    username: string | null;
    hasPassword: boolean;
    isAdmin: boolean;
  };
  passkeys: PasskeyItem[];
  activeSessionsCount: number;
}

export interface UserNotification {
  id: string;
  title: string;
  body: string;
  category: string;
  read: boolean;
  createdAt: string;
}

export interface InstructorReview {
  id: string;
  courseId: string;
  courseTitle: string;
  authorName: string;
  authorEmail: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Result {
  ok: boolean;
  error?: string;
}

export const CATEGORIES = [
  "Alle",
  "Entwicklung",
  "Design",
  "Business",
  "Sprachen",
  "Fitness",
  "Kreativ",
] as const;

export const FORMATS = ["Online Live", "Präsenz", "Hybrid"] as const;

export function initials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter((p) => p && !p.endsWith("."))
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function seatLabel(count: number): string {
  return count === 1 ? "1 Platz" : `${count} Plätze`;
}
