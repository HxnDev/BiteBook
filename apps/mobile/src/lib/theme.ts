/** My cookbook — pistachio, cobalt and forest ink. */

export type Palette = {
  plates: readonly string[];
  background: string;
  backgroundRaised: string;
  card: string;
  cardElevated: string;
  border: string;
  borderStrong: string;
  input: string;
  text: string;
  textSecondary: string;
  muted: string;
  faint: string;
  primary: string;
  primaryBright: string;
  onPrimary: string;
  primarySoft: string;
  primaryBorder: string;
  accent: string;
  accentSoft: string;
  onAccent: string;
  destructive: string;
  destructiveSoft: string;
};

export const palettes: { light: Palette; dark: Palette } = {
  dark: {
    plates: ["#243F2E", "#493A20", "#352D50", "#492F30", "#163F40"],
    background: "#0C1717",
    backgroundRaised: "#101E1F",
    card: "#152626",
    cardElevated: "#1D3131",
    border: "#2D4342",
    borderStrong: "#54706B",
    input: "#1D3030",
    text: "#EFFFEF",
    textSecondary: "#CDE4DA",
    muted: "#A6BFB7",
    faint: "#223735",
    primary: "#9DB5FF",
    primaryBright: "#B4C7FF",
    onPrimary: "#071A40",
    primarySoft: "#24365D",
    primaryBorder: "#536CA9",
    accent: "#FF9AA2",
    accentSoft: "#43252E",
    onAccent: "#300A10",
    destructive: "#FF9AA2",
    destructiveSoft: "#43252E",
  },
  light: {
    plates: ["#DDF6AD", "#FFE998", "#E7DEFF", "#FFDCCF", "#C8F0E5"],
    background: "#FCFAF6",
    backgroundRaised: "#FFFEFA",
    card: "#FFFFFF",
    cardElevated: "#F4F3EC",
    border: "#DDDFD4",
    borderStrong: "#A9B7AE",
    input: "#EEEFE5",
    text: "#07351D",
    textSecondary: "#254B37",
    muted: "#506757",
    faint: "#EFF1EB",
    primary: "#1936F5",
    primaryBright: "#1630DA",
    onPrimary: "#FFFFFF",
    primarySoft: "#E6EAFF",
    primaryBorder: "#9DAAFF",
    accent: "#B83446",
    accentSoft: "#FFE8E9",
    onAccent: "#FFFFFF",
    destructive: "#B83446",
    destructiveSoft: "#FFE8E9",
  },
};

export const font = {
  // Inter — body / UI
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  displayLight: "Inter_900Black",
  display: "Inter_800ExtraBold",
  displaySemibold: "Inter_900Black",
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 999,
};

export function plateColor(colors: Palette, id: string) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return colors.plates[hash % colors.plates.length];
}
