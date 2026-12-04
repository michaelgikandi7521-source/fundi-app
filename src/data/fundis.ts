import type { Fundi } from "../types";

// Sample Fundis, their performance and client reviews. Replace with real data
// from the database once Fundis are onboarded.
//
// To send a Fundi's bookings straight to their own WhatsApp, add their number
// in international format, e.g. `whatsapp: "254712345678"`. Only add numbers
// the Fundi has agreed to share. Fundis without one are booked via the Fundi team.

export const FUNDIS: Fundi[] = [
  { id: "1", name: "James Kamau", category: "Plumber", rating: 4.9, experienceYears: 8, status: "idle", verified: true, photoUrl: "", neighborhood: "Kilimani", repeatHires: 12, location: { lat: -1.2921, lng: 36.8219 }, bio: "Expert plumber with 8+ years in residential and commercial repairs.", workEthic: "Punctual, clean, always explains the problem first.", totalJobs: 156 },
  { id: "2", name: "Sarah Wanjiku", category: "Electrician", rating: 4.8, experienceYears: 5, status: "idle", verified: true, photoUrl: "", neighborhood: "Ngong", repeatHires: 8, location: { lat: -1.3021, lng: 36.8319 }, bio: "Certified electrician focused on home automation and safety audits.", workEthic: "Safety first. Detailed reports, quality materials.", totalJobs: 89 },
  { id: "3", name: "David Maina", category: "Carpenter", rating: 4.7, experienceYears: 12, status: "idle", verified: true, photoUrl: "", neighborhood: "Roysambu", repeatHires: 15, location: { lat: -1.2121, lng: 36.8919 }, bio: "Master carpenter specialising in custom furniture and kitchen fittings.", workEthic: "Attention to detail is my signature.", totalJobs: 210 },
  { id: "4", name: "John Omondi", category: "Painter", rating: 4.9, experienceYears: 6, status: "idle", verified: true, photoUrl: "", neighborhood: "Lavington", repeatHires: 20, location: { lat: -1.2721, lng: 36.7819 }, bio: "Professional painter delivering flawless results every time.", workEthic: "Cover furniture, leave the place spotless.", totalJobs: 134 },
  { id: "5", name: "Aisha Hassan", category: "Electrician", rating: 4.6, experienceYears: 4, status: "idle", verified: true, photoUrl: "", neighborhood: "Westlands", repeatHires: 6, location: { lat: -1.2621, lng: 36.8019 }, bio: "Skilled in diagnosing and repairing domestic electrical faults.", workEthic: "Very responsive and precise.", totalJobs: 45 },
  { id: "6", name: "Peter Njuguna", category: "Mason", rating: 4.8, experienceYears: 10, status: "idle", verified: true, photoUrl: "", neighborhood: "Langata", repeatHires: 18, location: { lat: -1.3321, lng: 36.7819 }, bio: "Extensive experience in bricklaying, concreting, and wall repairs.", workEthic: "Hard-working and always delivers on time.", totalJobs: 98 },
  { id: "7", name: "Grace Nduta", category: "Plumber", rating: 4.9, experienceYears: 7, status: "idle", verified: true, photoUrl: "", neighborhood: "Kileleshwa", repeatHires: 22, location: { lat: -1.2821, lng: 36.7919 }, bio: "Solar heating systems and indoor plumbing specialist.", workEthic: "I leave the workspace cleaner than I found it.", totalJobs: 176 },
  { id: "8", name: "Vincent Kariuki", category: "Carpenter", rating: 4.5, experienceYears: 3, status: "idle", verified: true, photoUrl: "", neighborhood: "Kasarani", repeatHires: 4, location: { lat: -1.2221, lng: 36.8919 }, bio: "Furniture repair and assembly.", workEthic: "Passionate about modern furniture design.", totalJobs: 21 },
];

export const PRICE_RANGE: Record<Fundi["category"], string> = {
  Plumber: "KSh 2,000 – 4,500",
  Electrician: "KSh 3,000 – 6,000",
  Carpenter: "KSh 2,500 – 5,000",
  Painter: "KSh 5,000 – 15,000",
  Mason: "KSh 3,500 – 8,000",
};

/** Short price label for compact lists. */
export const PRICE_SHORT: Record<Fundi["category"], string> = {
  Plumber: "KSh 2–4.5K",
  Electrician: "KSh 3–6K",
  Carpenter: "KSh 2.5–5K",
  Painter: "KSh 5–15K",
  Mason: "KSh 3.5–8K",
};

export interface Performance {
  /** Share of jobs started at the agreed time, 0–100. */
  onTimeRate: number;
  /** Typical time to reply to a new request, in minutes. */
  responseMins: number;
  /** Count of 5★, 4★, 3★, 2★, 1★ ratings. */
  ratingCounts: [number, number, number, number, number];
}

export const PERFORMANCE: Record<string, Performance> = {
  "1": { onTimeRate: 97, responseMins: 12, ratingCounts: [138, 14, 3, 1, 0] },
  "2": { onTimeRate: 95, responseMins: 18, ratingCounts: [74, 12, 2, 1, 0] },
  "3": { onTimeRate: 92, responseMins: 25, ratingCounts: [161, 36, 9, 3, 1] },
  "4": { onTimeRate: 98, responseMins: 10, ratingCounts: [121, 11, 2, 0, 0] },
  "5": { onTimeRate: 90, responseMins: 15, ratingCounts: [33, 8, 3, 1, 0] },
  "6": { onTimeRate: 96, responseMins: 20, ratingCounts: [82, 12, 3, 1, 0] },
  "7": { onTimeRate: 98, responseMins: 9, ratingCounts: [160, 13, 2, 1, 0] },
  "8": { onTimeRate: 88, responseMins: 30, ratingCounts: [13, 5, 2, 1, 0] },
};

export interface Review {
  author: string;
  area: string;
  rating: number;
  date: string;
  job: string;
  text: string;
}

export const REVIEWS: Record<string, Review[]> = {
  "1": [
    { author: "Wanjiru M.", area: "Kilimani", rating: 5, date: "2 weeks ago", job: "Leaking kitchen sink", text: "Came on time, found the problem in minutes and explained everything before starting. Left the kitchen clean." },
    { author: "Otieno K.", area: "Kileleshwa", rating: 5, date: "1 month ago", job: "Water tank connection", text: "Very professional. Fair price and the work has held up perfectly." },
    { author: "Faith N.", area: "Hurlingham", rating: 4, date: "2 months ago", job: "Blocked shower drain", text: "Good job, arrived a little later than agreed but called ahead to let me know." },
  ],
  "2": [
    { author: "Brian O.", area: "Westlands", rating: 5, date: "1 week ago", job: "Kitchen rewiring", text: "Rewired our kitchen in one afternoon and gave us a written safety report. Highly recommend." },
    { author: "Mercy A.", area: "Ngong", rating: 5, date: "3 weeks ago", job: "Faulty sockets", text: "Fixed three dead sockets and checked the whole board. Calm and careful." },
  ],
  "3": [
    { author: "Amina K.", area: "Lavington", rating: 5, date: "3 days ago", job: "Custom wardrobes", text: "The wardrobes look straight out of a magazine. Worth every shilling." },
    { author: "Kevin M.", area: "Roysambu", rating: 4, date: "1 month ago", job: "Kitchen cabinets", text: "Excellent finish. Took a day longer than planned because of materials, but kept me updated." },
  ],
  "4": [
    { author: "Grace W.", area: "Lavington", rating: 5, date: "1 week ago", job: "Living room repaint", text: "Covered every piece of furniture and left the place spotless. The finish is perfect." },
    { author: "Samuel T.", area: "Kileleshwa", rating: 5, date: "1 month ago", job: "Exterior walls", text: "Great colour advice and very neat work." },
  ],
  "5": [
    { author: "Joy C.", area: "Westlands", rating: 5, date: "2 weeks ago", job: "Lights tripping", text: "Found the fault quickly when two others couldn't. Very responsive on WhatsApp." },
    { author: "Ian P.", area: "Parklands", rating: 4, date: "2 months ago", job: "New sockets", text: "Neat work and fair price." },
  ],
  "6": [
    { author: "Lucy W.", area: "Langata", rating: 5, date: "3 weeks ago", job: "Boundary wall repair", text: "Strong, straight wall and finished exactly when he said he would." },
    { author: "Paul G.", area: "Karen", rating: 5, date: "2 months ago", job: "Concrete driveway", text: "Hard-working team, very tidy site." },
  ],
  "7": [
    { author: "Esther M.", area: "Kileleshwa", rating: 5, date: "5 days ago", job: "Solar water heater", text: "Installed our solar heater and showed us how to maintain it. Spotless work." },
    { author: "Dennis K.", area: "Kilimani", rating: 5, date: "1 month ago", job: "Low water pressure", text: "Sorted out pressure problems in the whole flat. Explained everything clearly." },
  ],
  "8": [
    { author: "Nancy A.", area: "Kasarani", rating: 5, date: "1 week ago", job: "Bed assembly", text: "Assembled our bed and two shelves quickly. Friendly and careful." },
    { author: "Tom O.", area: "Roysambu", rating: 4, date: "3 weeks ago", job: "Door repair", text: "Fixed a sticking door. Good work, a bit slow to reply at first." },
  ],
};
