export type CharacterGender = "Male" | "Female";
export type CharacterAgeGroup = "20s-30s" | "40s-50s" | "60s+";
export type CharacterClothing = "Business Casual" | "Casual" | "Corporate" | "Industry" | "Medical";

export interface MockCharacter {
  id: string;
  name: string;
  image: string;
  clothing: CharacterClothing;
  gender: CharacterGender;
  ageGroup: CharacterAgeGroup;
}

export interface CharacterFilters {
  clothing: CharacterClothing[];
  gender: CharacterGender[];
  ageGroup: CharacterAgeGroup[];
}

