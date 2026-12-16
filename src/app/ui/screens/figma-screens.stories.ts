import { moduleMetadata } from "@storybook/angular-vite";
import { NgpToggleGroup, NgpToggleGroupItem } from "ng-primitives/toggle-group";
import { expect, fn } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwAiRecommendation, type KwAiSuggestion } from "../ai-recommendation/ai-recommendation";
import { KwBookingCard, type KwBooking } from "../booking-card/booking-card";
import { KwBottomNav } from "../bottom-nav/bottom-nav";
import { KwBottomSheet } from "../bottom-sheet/bottom-sheet";
import { KwButton } from "../button/button";
import { KwChip } from "../chip/chip";
import { COMPOSE_COURSE, FIGMA_COURSE } from "../course";
import { KwCourseHero } from "../course-hero/course-hero";
import { KwCourseTile } from "../course-tile/course-tile";
import { KwHighlightList } from "../highlight-list/highlight-list";
import { KwInstructorCard } from "../instructor-card/instructor-card";
import { KwPhoneFrame } from "../phone-frame/phone-frame";
import { KwPriceBar } from "../price-bar/price-bar";
import { KwQuantityStepper } from "../quantity-stepper/quantity-stepper";
import { KwSearchField } from "../search-field/search-field";
import { KwSegmentedTabs } from "../segmented-tabs/segmented-tabs";
import { KwSessionPicker, type KwSessionOption } from "../session-picker/session-picker";
import { KwTextField } from "../text-field/text-field";

/**
 * The Figma page "📱 App Screens" (KursWelt Mobile Screens, light and dark),
 * built from the KursWelt UI components in a 390 × 844 phone frame.
 */

const sessions: KwSessionOption[] = [
  {
    id: "dec",
    dateLabel: "Sa, 12. Dez – So, 13. Dez",
    timeLabel: "10:00 – 16:00 Uhr",
    location: "Online Live (Zoom)",
    seats: 3,
  },
  {
    id: "jan",
    dateLabel: "Sa, 16. Jan – So, 17. Jan",
    timeLabel: "10:00 – 16:00 Uhr",
    location: "Online Live (Zoom)",
    seats: 10,
  },
];

const booking: KwBooking = {
  code: "KW-4821",
  status: "confirmed",
  courseTitle: "Jetpack Compose & SwiftUI Masterclass",
  dateLabel: "Sa, 12. Dez – So, 13. Dez · 10:00 – 16:00 Uhr",
  location: "Online Live (Zoom)",
  attendee: "Sebastian Koch",
  seats: 1,
  note: "Freue mich auf den Material-3-Teil!",
  price: 249,
  bookedOnLabel: "03. Dez",
};

const suggestions: KwAiSuggestion[] = [
  {
    match: 98,
    price: 249,
    title: "Jetpack Compose & SwiftUI Masterclass",
    reason: "Direkter Praxis-Fokus auf moderne deklarative Mobile-UIs & State-Management.",
    meta: "Entwicklung · Fortgeschritten · 12 Plätze frei",
  },
  {
    match: 88,
    price: 189,
    title: "UI/UX Design Systeme in Figma",
    reason: "Ideale Ergänzung für sauberes Design-System-Handoff in Mobile-Teams.",
    meta: "Design · Einsteiger · 7 Plätze frei",
  },
];

const screenStyles = `
  .body {
    display: flex;
    flex: 1 0 0;
    flex-direction: column;
    gap: 12px;
    min-height: 0;
    padding: 6px 16px 12px;
    overflow: hidden;
    line-height: normal;
  }
  .body.roomy { gap: 14px; padding-bottom: 14px; }
  .title { display: flex; flex-direction: column; gap: 2px; }
  h1, h2, p { margin: 0; }
  .brand { color: var(--kw-primary); font-size: 26px; font-weight: 800; }
  .page-title { font-size: 24px; font-weight: 800; }
  .lead { color: var(--kw-text-muted); font-size: 13px; }
  .lead.small { font-size: 12px; }
  .chips { display: flex; gap: 8px; }
  .chips.tight { gap: 6px; }
  .count { color: var(--kw-text-muted); font-size: 13px; font-weight: 600; }
  .list { display: flex; flex-direction: column; gap: 14px; }
  .list.small { gap: 12px; }
  .detail { display: flex; flex: 1 0 0; flex-direction: column; gap: 14px; min-height: 0; padding: 14px 16px; overflow: hidden; }
  .scrim { display: flex; flex: 1 0 0; flex-direction: column; justify-content: flex-end; background: rgb(15 23 42 / 55%); }
  .summary { display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; border-radius: 14px; background: var(--kw-surface-2); }
  .summary strong { font-size: 13px; }
  .summary span { color: var(--kw-text-muted); font-size: 11px; }
  hr { width: 100%; margin: 0; border: 0; border-top: 1px solid var(--kw-border); }
  .total { display: flex; align-items: center; justify-content: space-between; }
  .total span { font-size: 15px; font-weight: 600; }
  .total strong { color: var(--kw-primary); font-size: 22px; font-weight: 800; }
  .login { display: flex; flex: 1 0 0; flex-direction: column; gap: 14px; padding: 20px 20px 24px; }
  .logo-row { display: flex; align-items: center; gap: 12px; }
  .logo { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 14px; background: var(--kw-primary); color: var(--kw-on-primary); font-size: 17px; font-weight: 800; }
  .login h1 { font-size: 20px; font-weight: 800; }
  .or-line { padding: 4px 0; color: var(--kw-text-muted); font-size: 12px; font-weight: 500; text-align: center; }
  .advisor { display: flex; flex: 1 0 0; flex-direction: column; gap: 12px; padding: 12px 18px 20px; }
  .ai-badge { align-self: flex-start; padding: 4px 10px; border-radius: 999px; background: var(--kw-ai-soft); color: var(--kw-on-ai-soft); font-size: 11px; font-weight: 700; }
  .advisor h1 { font-size: 22px; font-weight: 800; }
  .prompt { padding: 10px 12px; border: 1px solid var(--kw-border); border-radius: 12px; background: var(--kw-surface); color: var(--kw-text); font: inherit; font-size: 12px; resize: none; }
  .answer { padding: 10px 12px; border-radius: 12px; background: var(--kw-primary-soft); font-size: 12px; font-weight: 500; }
`;

const meta = preview.meta({
  component: KwPhoneFrame,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  decorators: [
    moduleMetadata({
      imports: [
        KwAiRecommendation,
        KwBookingCard,
        KwBottomNav,
        KwBottomSheet,
        KwButton,
        KwChip,
        KwCourseHero,
        KwCourseTile,
        KwHighlightList,
        KwInstructorCard,
        KwPriceBar,
        KwQuantityStepper,
        KwSearchField,
        KwSegmentedTabs,
        KwSessionPicker,
        KwTextField,
        NgpToggleGroup,
        NgpToggleGroupItem,
      ],
    }),
  ],
});

/** 01 · Kurskatalog (Entdecken) */
export const Catalog = meta
  .type<{ args: { category: string[]; navigate: (id: string) => void } }>()
  .story({
    args: { category: ["Alle"], navigate: fn() },
    render: (args) => ({
      props: { ...args, compose: COMPOSE_COURSE, figma: FIGMA_COURSE },
      styles: [screenStyles],
      template: `
        <kw-phone-frame>
          <div class="body">
            <div class="title">
              <h1 class="brand">KursWelt</h1>
              <p class="lead">Entdecke praxisnahe Workshops &amp; Live-Kurse</p>
            </div>
            <button kwButton variant="tonal-outline" size="sm" [block]="true">Anmelden</button>
            <button kwButton variant="ai" size="sm" [block]="true">✨&nbsp;&nbsp;KI-Kursberater fragen</button>
            <kw-search-field />
            <div
              class="chips"
              ngpToggleGroup
              aria-label="Kategorie"
              [ngpToggleGroupAllowDeselection]="false"
              [(ngpToggleGroupValue)]="category"
            >
              @for (cat of ['Alle', 'Entwicklung', 'Design', 'Business']; track cat) {
                <button kwChip ngpToggleGroupItem [ngpToggleGroupItemValue]="cat">{{ cat }}</button>
              }
            </div>
            <h2 class="count">7 Kurse gefunden</h2>
            <kw-course-tile [course]="compose" [bookmarked]="true" />
            <kw-course-tile [course]="figma" [bookmarked]="true" />
          </div>
          <kw-bottom-nav kwFooter active="discover" (select)="navigate($event)" />
        </kw-phone-frame>
      `,
    }),
    play: async ({ args, canvas, userEvent }) => {
      await expect(canvas.getByRole("heading", { level: 1, name: "KursWelt" })).toBeVisible();
      await expect(canvas.getByRole("radio", { name: "Alle" })).toHaveAttribute(
        "aria-checked",
        "true",
      );
      await userEvent.click(canvas.getByRole("radio", { name: "Design" }));
      await expect(canvas.getByRole("radio", { name: "Design" })).toHaveAttribute(
        "aria-checked",
        "true",
      );
      await userEvent.click(canvas.getByRole("button", { name: "Buchungen (1)" }));
      await expect(args.navigate).toHaveBeenCalledWith("bookings");
    },
  });

/** 02 · Kursdetails */
export const CourseDetail = meta.type<{ args: { session: string; book: () => void } }>().story({
  args: { session: "dec", book: fn() },
  render: (args) => ({
    props: { ...args, compose: COMPOSE_COURSE, sessions },
    styles: [screenStyles],
    template: `
        <kw-phone-frame [statusBar]="false">
          <kw-course-hero [course]="compose" level="Fortgeschritten" [bookmarked]="true" />
          <div class="detail">
            <kw-instructor-card name="Dr. Lukas Brenner" headline="Principal Mobile Engineer" />
            <kw-highlight-list
              [items]="[
                'Unidirektionaler Datenfluss & UI-Performance',
                'Design-Systeme, Motion & adaptive Layouts',
                'Inklusive Code-Reviews & Teilnahmezertifikat'
              ]"
            />
            <kw-session-picker [sessions]="sessions" [(value)]="session" />
          </div>
          <kw-price-bar kwFooter [price]="249" (action)="book()" />
        </kw-phone-frame>
      `,
  }),
  play: async ({ args, canvas, userEvent }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: COMPOSE_COURSE.title }),
    ).toBeVisible();
    await expect(canvas.getByText("Nur noch 3 frei")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Platz buchen" }));
    await expect(args.book).toHaveBeenCalledOnce();
  },
});

/** 03 · Buchungs-Sheet */
export const BookingSheet = meta.type<{ args: { seats: number; submit: () => void } }>().story({
  args: { seats: 1, submit: fn() },
  render: (args) => ({
    props: args,
    styles: [screenStyles],
    template: `
        <kw-phone-frame [statusBar]="false">
          <div class="scrim">
            <h1 class="cdk-visually-hidden">Kursdetails</h1>
            <kw-bottom-sheet title="Kursplatz buchen" role="dialog" aria-labelledby="kw-bottom-sheet-title">
              <div class="summary">
                <strong>Jetpack Compose &amp; SwiftUI Masterclass</strong>
                <span>Sa, 12. Dez – So, 13. Dez · 10:00 – 16:00 Uhr</span>
                <span>Online Live (Zoom)</span>
              </div>
              <kw-text-field label="Vollständiger Name" value="Sebastian Koch" autocomplete="name" />
              <kw-text-field label="E-Mail-Adresse" type="email" value="sebastian@example.de" autocomplete="email" />
              <kw-quantity-stepper hint="Noch 3 frei" [max]="3" [(value)]="seats" />
              <kw-text-field label="Notiz an die Kursleitung (optional)" value="Freue mich auf den Material-3-Teil!" />
              <hr />
              <div class="total"><span>Gesamtbetrag</span><strong>{{ seats * 249 }} €</strong></div>
              <button kwButton [block]="true" (click)="submit()">Verbindlich buchen ({{ seats * 249 }} €)</button>
            </kw-bottom-sheet>
          </div>
        </kw-phone-frame>
      `,
  }),
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole("heading", { name: "Kursplatz buchen" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Mehr" }));
    await expect(canvas.getByText("498 €")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Verbindlich buchen (498 €)" }));
    await expect(args.submit).toHaveBeenCalledOnce();
  },
});

/** 04 · Meine Buchungen */
export const MyBookings = meta.type<{ args: { filter: string[]; cancel: () => void } }>().story({
  args: { filter: ["Alle"], cancel: fn() },
  render: (args) => ({
    props: { ...args, booking },
    styles: [screenStyles],
    template: `
        <kw-phone-frame>
          <div class="body roomy">
            <div class="title">
              <h1 class="page-title">Meine Buchungen</h1>
              <p class="lead small">Alle gebuchten Kurse, Tickets und Termine im Überblick</p>
            </div>
            <div
              class="chips"
              ngpToggleGroup
              aria-label="Status"
              [ngpToggleGroupAllowDeselection]="false"
              [(ngpToggleGroupValue)]="filter"
            >
              @for (f of ['Alle', 'Bestätigt', 'Storniert']; track f) {
                <button kwChip ngpToggleGroupItem [ngpToggleGroupItemValue]="f">{{ f }}</button>
              }
            </div>
            <h2 class="cdk-visually-hidden">Buchungen</h2>
            <kw-booking-card [booking]="booking" (cancel)="cancel()" />
          </div>
          <kw-bottom-nav kwFooter active="bookings" />
        </kw-phone-frame>
      `,
  }),
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: "Meine Buchungen" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Stornieren" }));
    await expect(args.cancel).toHaveBeenCalledOnce();
  },
});

/** 05 · Merkliste */
export const Bookmarks = meta.story({
  render: () => ({
    props: { compose: COMPOSE_COURSE, figma: FIGMA_COURSE },
    styles: [screenStyles],
    template: `
      <kw-phone-frame>
        <div class="body roomy">
          <div class="title">
            <h1 class="page-title">Merkliste</h1>
            <p class="lead small">Deine gespeicherten Kurse für später</p>
          </div>
          <h2 class="cdk-visually-hidden">Gespeicherte Kurse</h2>
          <kw-course-tile [course]="compose" [bookmarked]="true" />
          <kw-course-tile [course]="figma" [bookmarked]="true" />
        </div>
        <kw-bottom-nav kwFooter active="bookmarks" />
      </kw-phone-frame>
    `,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: "Merkliste" })).toBeVisible();
    await expect(canvas.getAllByRole("article")).toHaveLength(2);
  },
});

/** 06 · Anmelden (Google · Passwort · Passkey) */
export const Login = meta.type<{ args: { mode: string; submit: () => void } }>().story({
  args: { mode: "login", submit: fn() },
  render: (args) => ({
    props: {
      ...args,
      modes: [
        { value: "login", label: "Anmelden" },
        { value: "register", label: "Konto erstellen" },
      ],
    },
    styles: [screenStyles],
    template: `
        <kw-phone-frame>
          <div class="login">
            <div class="logo-row">
              <span class="logo" aria-hidden="true">KW</span>
              <div class="title">
                <h1>Bei KursWelt anmelden</h1>
                <p class="lead">Wähle deine bevorzugte Methode</p>
              </div>
            </div>
            <button kwButton variant="outline" size="md" [block]="true">G&nbsp;&nbsp;&nbsp;Mit Google fortfahren</button>
            <button kwButton variant="tonal" size="md" [block]="true">Mit Passkey anmelden</button>
            <p class="or-line">oder mit Benutzername &amp; Passwort</p>
            <kw-segmented-tabs label="Anmeldeart" [options]="modes" [(value)]="mode" />
            <kw-text-field variant="stacked" label="Benutzername oder E-Mail" value="sebastian.koch" autocomplete="username" />
            <kw-text-field variant="stacked" label="Passwort" type="password" value="geheim-passwort" autocomplete="current-password" />
            <button kwButton size="xl" [block]="true" (click)="submit()">
              {{ mode === 'login' ? 'Mit Passwort anmelden' : 'Konto erstellen' }}
            </button>
          </div>
        </kw-phone-frame>
      `,
  }),
  play: async ({ args, canvas, userEvent }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: "Bei KursWelt anmelden" }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Mit Passwort anmelden" }));
    await expect(args.submit).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole("radio", { name: "Konto erstellen" }));
    await expect(canvas.getByRole("button", { name: "Konto erstellen" })).toBeVisible();
  },
});

/** 07 · KI-Kursberater (Workers AI) */
export const AiAdvisor = meta.type<{ args: { ask: () => void } }>().story({
  args: { ask: fn() },
  render: (args) => ({
    props: { ...args, suggestions },
    styles: [screenStyles],
    template: `
        <kw-phone-frame>
          <div class="advisor">
            <span class="ai-badge">✨ Cloudflare Workers AI</span>
            <div class="title">
              <h1>KI-Kursberater</h1>
              <p class="lead small">Beschreibe dein Ziel — ich finde den idealen Kurs.</p>
            </div>
            <div class="chips tight">
              @for (s of ['Mobile-Apps', 'KI & Prompts', 'Figma Design']; track s) {
                <button kwChip variant="suggestion">{{ s }}</button>
              }
            </div>
            <textarea class="prompt" rows="2" aria-label="Dein Lernziel">Ich möchte moderne Mobile-Apps mit Compose oder SwiftUI entwickeln.</textarea>
            <button kwButton variant="ai" size="md" [block]="true" (click)="ask()">✨&nbsp;&nbsp;Kurse empfehlen lassen</button>
            <p class="answer" aria-live="polite">
              Für dein Ziel passt unsere Compose &amp; SwiftUI Masterclass perfekt. Als Ergänzung empfehle ich das Figma
              Design-System-Training.
            </p>
            <h2 class="cdk-visually-hidden">Empfehlungen</h2>
            <div class="list small">
              @for (s of suggestions; track s.title) {
                <kw-ai-recommendation [recommendation]="s" />
              }
            </div>
          </div>
        </kw-phone-frame>
      `,
  }),
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: "KI-Kursberater" })).toBeVisible();
    await expect(canvas.getByText("98 % Match")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Kurse empfehlen lassen/ }));
    await expect(args.ask).toHaveBeenCalledOnce();
  },
});

// Dark mode: the second row of the Figma page ("KursWelt Mobile Screens — Dark Mode").
export const CatalogDark = Catalog.extend({ globals: { theme: "dark" } });
export const CourseDetailDark = CourseDetail.extend({ globals: { theme: "dark" } });
export const BookingSheetDark = BookingSheet.extend({ globals: { theme: "dark" } });
export const MyBookingsDark = MyBookings.extend({ globals: { theme: "dark" } });
export const BookmarksDark = Bookmarks.extend({ globals: { theme: "dark" } });
export const LoginDark = Login.extend({ globals: { theme: "dark" } });
export const AiAdvisorDark = AiAdvisor.extend({ globals: { theme: "dark" } });
