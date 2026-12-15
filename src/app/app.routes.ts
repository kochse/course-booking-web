import { Routes } from "@angular/router";

export const routes: Routes = [
  {
    path: "",
    title: "KursWelt — Kurse entdecken & buchen",
    loadComponent: () => import("./pages/home/home").then((m) => m.HomePage),
  },
  {
    path: "course/:id",
    loadComponent: () =>
      import("./pages/course-detail/course-detail").then((m) => m.CourseDetailPage),
  },
  {
    path: "bookings",
    title: "Meine Buchungen · KursWelt",
    loadComponent: () => import("./pages/bookings/bookings").then((m) => m.BookingsPage),
  },
  {
    path: "bookmarks",
    title: "Merkliste · KursWelt",
    loadComponent: () => import("./pages/bookmarks/bookmarks").then((m) => m.BookmarksPage),
  },
  {
    path: "account",
    title: "Konto & Passkeys · KursWelt",
    loadComponent: () => import("./pages/account/account").then((m) => m.AccountPage),
  },
  {
    path: "instructor",
    title: "Dozenten-Portal · KursWelt",
    loadComponent: () => import("./pages/instructor/instructor").then((m) => m.InstructorPage),
  },
  {
    path: "**",
    title: "Seite nicht gefunden · KursWelt",
    loadComponent: () => import("./pages/not-found/not-found").then((m) => m.NotFoundPage),
  },
];
