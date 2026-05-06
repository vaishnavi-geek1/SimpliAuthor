import { MockCharacter } from "./character";

const avatarSvg = (name: string, color: string, accent: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='260' height='360' viewBox='0 0 260 360'>
      <rect width='260' height='360' fill='#f5f5f5'/>
      <circle cx='130' cy='88' r='42' fill='${color}'/>
      <rect x='70' y='145' width='120' height='165' rx='56' fill='${color}'/>
      <rect x='88' y='166' width='84' height='22' rx='10' fill='${accent}' opacity='0.85'/>
      <text x='130' y='338' font-family='Arial' font-size='19' text-anchor='middle' fill='#111'>${name}</text>
    </svg>`
  )}`;

export const mockCharacters: MockCharacter[] = [
  { id: "1", name: "Craig", image: avatarSvg("Craig", "#616161", "#f9a825"), clothing: "Industry", gender: "Male", ageGroup: "20s-30s" },
  { id: "2", name: "Lange", image: avatarSvg("Lange", "#455a64", "#c62828"), clothing: "Corporate", gender: "Male", ageGroup: "40s-50s" },
  { id: "3", name: "Renita", image: avatarSvg("Renita", "#6a1b4d", "#8e24aa"), clothing: "Business Casual", gender: "Female", ageGroup: "20s-30s" },
  { id: "4", name: "Gianna", image: avatarSvg("Gianna", "#795548", "#d81b60"), clothing: "Casual", gender: "Female", ageGroup: "40s-50s" },
  { id: "5", name: "Robert", image: avatarSvg("Robert", "#546e7a", "#43a047"), clothing: "Casual", gender: "Male", ageGroup: "20s-30s" },
  { id: "6", name: "Laura", image: avatarSvg("Laura", "#37474f", "#1e88e5"), clothing: "Business Casual", gender: "Female", ageGroup: "20s-30s" },
  { id: "7", name: "Jonathan", image: avatarSvg("Jonathan", "#607d8b", "#8d6e63"), clothing: "Corporate", gender: "Male", ageGroup: "60s+" },
  { id: "8", name: "Andrea", image: avatarSvg("Andrea", "#455a64", "#f4511e"), clothing: "Industry", gender: "Female", ageGroup: "20s-30s" },
  { id: "9", name: "Mia", image: avatarSvg("Mia", "#546e7a", "#ef5350"), clothing: "Medical", gender: "Female", ageGroup: "40s-50s" },
  { id: "10", name: "Noah", image: avatarSvg("Noah", "#37474f", "#26a69a"), clothing: "Medical", gender: "Male", ageGroup: "40s-50s" },
  { id: "11", name: "Sophia", image: avatarSvg("Sophia", "#6d4c41", "#ab47bc"), clothing: "Corporate", gender: "Female", ageGroup: "60s+" },
  { id: "12", name: "Ethan", image: avatarSvg("Ethan", "#5d4037", "#29b6f6"), clothing: "Business Casual", gender: "Male", ageGroup: "20s-30s" },
  { id: "13", name: "Ava", image: avatarSvg("Ava", "#455a64", "#ff7043"), clothing: "Casual", gender: "Female", ageGroup: "20s-30s" },
  { id: "14", name: "Liam", image: avatarSvg("Liam", "#616161", "#9ccc65"), clothing: "Industry", gender: "Male", ageGroup: "40s-50s" },
  { id: "15", name: "Emma", image: avatarSvg("Emma", "#546e7a", "#ffa726"), clothing: "Medical", gender: "Female", ageGroup: "60s+" },
  { id: "16", name: "Mason", image: avatarSvg("Mason", "#424242", "#7e57c2"), clothing: "Corporate", gender: "Male", ageGroup: "60s+" },
];

