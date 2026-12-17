import { Golos_Text } from "next/font/google";

/** Golos Text: root layout ба global-error хоёулаа ашиглана (global-error нь layout-ийг орлодог). */
export const golos = Golos_Text({
  subsets: ["cyrillic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-golos",
});
