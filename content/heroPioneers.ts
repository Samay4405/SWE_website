/** Women in STEM shown as interactive nodes in the home hero constellation. */
export interface HeroPioneer {
  id: string;
  name: string;
  /** Short label for the tiny pixel caption beside the node */
  label: string;
  field: string;
  /** One short line about her contribution */
  line: string;
  /** 240×300 head-and-shoulders crop */
  img: string;
  /** Required attribution for non-public-domain photos */
  credit?: string;
}

export const heroPioneers: HeroPioneer[] = [
  {
    id: "ada-lovelace",
    name: "Ada Lovelace",
    label: "Ada Lovelace",
    field: "Mathematics",
    line: "Wrote the first published algorithm for a computing machine, in 1843.",
    img: "/images/hero/pioneers/ada-lovelace.jpg",
  },
  {
    id: "marie-curie",
    name: "Marie Curie",
    label: "Marie Curie",
    field: "Physics · Chemistry",
    line: "The only person to win Nobel Prizes in two different sciences.",
    img: "/images/hero/pioneers/marie-curie.jpg",
  },
  {
    id: "rosalind-franklin",
    name: "Rosalind Franklin",
    label: "R. Franklin",
    field: "X-ray Crystallography",
    line: "Her X-ray image, Photo 51, revealed the double-helix structure of DNA.",
    img: "/images/hero/pioneers/rosalind-franklin.jpg",
    credit: "Photo: MRC LMB, CC BY-SA 4.0",
  },
  {
    id: "janaki-ammal",
    name: "Janaki Ammal",
    label: "Janaki Ammal",
    field: "Botany · Genetics",
    line: "Pioneering cytogeneticist who bred India’s high-yield sugarcane hybrids.",
    img: "/images/hero/pioneers/janaki-ammal.jpg",
  },
  {
    id: "katherine-johnson",
    name: "Katherine Johnson",
    label: "K. Johnson",
    field: "Mathematics · NASA",
    line: "Calculated the trajectories that carried NASA astronauts to orbit and the Moon.",
    img: "/images/hero/pioneers/katherine-johnson.jpg",
  },
  {
    id: "kalpana-chawla",
    name: "Kalpana Chawla",
    label: "Kalpana Chawla",
    field: "Aerospace Engineering",
    line: "First woman of Indian origin in space, aboard Columbia in 1997.",
    img: "/images/hero/pioneers/kalpana-chawla.jpg",
  },
  {
    id: "hedy-lamarr",
    name: "Hedy Lamarr",
    label: "Hedy Lamarr",
    field: "Wireless Engineering",
    line: "Co-invented frequency hopping, a forerunner of Wi-Fi and Bluetooth.",
    img: "/images/hero/pioneers/hedy-lamarr.jpg",
  },
  {
    id: "grace-hopper",
    name: "Grace Hopper",
    label: "Grace Hopper",
    field: "Computer Science",
    line: "Built the first compiler and paved the way for COBOL.",
    img: "/images/hero/pioneers/grace-hopper.jpg",
  },
];
