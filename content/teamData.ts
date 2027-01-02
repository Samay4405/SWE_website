export interface EditorialTeamMember {
  id: string;
  name: string;
  designation: string;
  photo: string;
  photoScale?: number;
  photoPosition?: { x: number; y: number };
  quote: string;
}

/**
  * Core Team Members (8 members)
  * Easily update names, designations, photographs, or personal quotes below.
  */
export const coreTeamMembers: EditorialTeamMember[] = [
  {
    id: "core-1",
    name: "Aarika Shah",
    designation: "President",
    photo: "/images/team/aarika-shah.jpg",
    quote: "Leading with purpose, inspiring with action.",
  },
  {
    id: "core-2",
    name: "Padmali Joshi",
    designation: "Vice President",
    photo: "/images/team/padmali-joshi.jpg",
    photoScale: 1.4,
    photoPosition: { x: 0, y: 40 },
    quote: "Turning collaboration into opportunities, and ideas into impact",
  },
  {
    id: "core-3",
    name: "Dia Swami",
    designation: "Secretary",
    photo: "/images/team/dia-swami.jpg",
    quote: "Keeping every detail in motion.",
  },
  {
    id: "core-4",
    name: "Fariha Naikwadi",
    designation: "Joint Secretary",
    photo: "/images/team/fariha-naikwadi.jpeg",
    quote: "Making every moving part come together.",
  },
  {
    id: "core-5",
    name: "Ananya Deshmukh",
    designation: "Treasurer",
    photo: "/images/team/ananya-deshmukh.jpg",
    quote: "Behind every figure, a commitment to the team.",
  },
  {
    id: "core-6",
    name: "Rashi Rangrej",
    designation: "Joint Treasurer",
    photo: "/images/team/rashi-rangrej.JPG",
    photoPosition: { x: 75, y: 0 },
    quote: "Balancing ideas, budgets and possibilities.",
  },
  {
    id: "core-7",
    name: "Mrinmayee Gokhale",
    designation: "Affiliate Manager",
    photo: "/images/team/mrinmayee-gokhale.jpeg",
    photoPosition: { x: 0, y: 50},
    quote: "Building bridges beyond our community.",
  },
  {
    id: "core-8",
    name: "Krisha Oswal",
    designation: "Joint Affiliate Manager",
    photo: "/images/team/krisha-oswal.jpg",
    photoScale: 1.8,
    photoPosition: { x: 0, y: 60},
    quote: "Connecting people, creating lasting opportunities.",
  },
];

/**
  * The Heads Team Members (14 members)
  * Easily update names, designations, photographs, or personal quotes below.
  */
export const headsTeamMembers: EditorialTeamMember[] = [
  {
    id: "head-1",
    name: "Vikram Rathod",
    designation: "Sponsorship Head",
    photo: "/images/team/head-vikram-rathod.jpg",
    quote: "Building connections that create possibilities.",
  },
  {
    id: "head-2",
    name: "Isha Shikhare",
    designation: "Sponsorship Head",
    photo: "/images/team/head-isha-shikhare.jpg",
    photoScale: 2.2,
    photoPosition: { x: 0, y: 35},
    quote: "Put your money where the impact is.",
  },
  {
    id: "head-3",
    name: "Ahana Rahman",
    designation: "Content Head",
    photo: "/images/team/head-ahana-rahman.jpg",
    quote: "If you're not prepared to be wrong, you'll never come up with anything original.",
  },
  {
    id: "head-4",
    name: "Sayee Joshi",
    designation: "Content Head",
    photo: "/images/team/head-sayee-joshi.jpg",
    quote: "Finding the right words for every story.",
  },
  {
    id: "head-5",
    name: "Sonali Dash",
    designation: "Events Head",
    photo: "/images/team/head-sonali-dash.jpg",
    photoPosition: { x: 0, y: 35},
    quote: "Let imagination lead the way to something wonderful.",
  },
  {
    id: "head-6",
    name: "Samiya Rashid",
    designation: "Events Head",
    photo: "/images/team/head-samiya-rashid.jpg",
    quote: "Turning plans into unforgettable experiences.",
  },
  {
    id: "head-7",
    name: "Ananya Apparaju",
    designation: "HR Head",
    photo: "/images/team/head-ananya-apparaju.jpg",
    photoScale: 1.4,
    photoPosition: { x: 0, y: 35},
    quote: "Bringing people together, building bonds.",
  },
  {
    id: "head-8",
    name: "Janhavi Modak",
    designation: "HR Head",
    photo: "/images/team/head-janhavi-modak.jpg",
    photoScale: 1.4,
    photoPosition: { x: 0, y: 35},
    quote: "Making everyone feel like they belong.",
  },
  {
    id: "head-9",
    name: "Prisha Joshi",
    designation: "Media and Marketing Head",
    photo: "/images/team/head-prisha-joshi.jpg",
    photoPosition: { x: 0, y: 35},
    quote: "Telling stories that deserve to be seen.",
  },
  {
    id: "head-10",
    name: "Mahin Shaikh",
    designation: "Media and Marketing Head",
    photo: "/images/team/head-mahin-shaikh.jpg",
    photoScale: 1.4,
    photoPosition: { x: 0, y: 35},
    quote: "Making every moment reach the right audience.",
  },
  {
    id: "head-11",
    name: "Shireen Fatima",
    designation: "Design Head",
    photo: "/images/team/head-shireen-fatima.jpg",
    quote: "Making creativity speak without words.",
  },
  {
    id: "head-12",
    name: "Srushti Jayaraman",
    designation: "Design Head",
    photo: "/images/team/head-srushti-jayaraman.jpg",
    quote: "Turning imagination into visual stories.",
  },
  {
    id: "head-13",
    name: "Samay Gandhi",
    designation: "Technical Head",
    photo: "/images/team/head-samay-gandhi.jpg",
    photoPosition: { x: 0, y: 35},
    quote: "Turning ideas into things that work.",
  },
  {
    name: "Prachi Desai",
    designation: "Technical Head",
    photo: "/images/team/head-prachi-desai.jpg",
    quote: "Building solutions, one line at a time.",
    id: "head-14",
  },
];
