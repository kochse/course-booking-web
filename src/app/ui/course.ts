/** Course data shown by the Figma course components (catalog tile, detail hero). */
export interface KwCourseSummary {
  title: string;
  subtitle: string;
  instructor: string;
  durationLabel: string;
  dateLabel: string;
  seats: number;
  rating: number;
  reviewCount: number;
  price: number;
  tags: string[];
  /** Start and end colour of the course gradient. */
  gradient: [string, string];
}

export const COMPOSE_COURSE: KwCourseSummary = {
  title: "Jetpack Compose & SwiftUI Masterclass",
  subtitle: "Moderne deklarative Mobile-UIs produktionsreif entwickeln",
  instructor: "Dr. Lukas Brenner",
  durationLabel: "2 Tage · 12 Std.",
  dateLabel: "Sa, 12. Dez – So, 13. Dez",
  seats: 13,
  rating: 4.9,
  reviewCount: 128,
  price: 249,
  tags: ["Entwicklung", "Online Live"],
  gradient: ["#1a56db", "#0e9f6e"],
};

export const FIGMA_COURSE: KwCourseSummary = {
  title: "UI/UX Design Systeme in Figma",
  subtitle: "Von Wireframes bis zum wiederverwendbaren Design System",
  instructor: "Miriam Lindner",
  durationLabel: "1 Tag · 7 Std.",
  dateLabel: "Fr, 22. Jan",
  seats: 7,
  rating: 4.8,
  reviewCount: 94,
  price: 189,
  tags: ["Design", "Hybrid"],
  gradient: ["#7e3af2", "#e74694"],
};
