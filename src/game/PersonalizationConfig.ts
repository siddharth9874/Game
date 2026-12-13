export type SportThemeId = 'cricket' | 'football';
export type DestinationThemeId = 'hills' | 'city' | 'village' | 'beaches';
export type CuisineThemeId = 'indian' | 'chinese' | 'italian';
export type SuperheroThemeId = 'thor' | 'hulk' | 'iron-man' | 'captain-america';

export interface PersonalizationConfig {
  sport: SportThemeId;
  destination: DestinationThemeId;
  cuisine: CuisineThemeId;
  superhero: SuperheroThemeId;
}

export const DEFAULT_PERSONALIZATION: PersonalizationConfig = {
  sport: 'cricket',
  destination: 'beaches',
  cuisine: 'indian',
  superhero: 'iron-man',
};

export interface ThemeOption<T extends string> {
  id: T;
  label: string;
  emoji: string;
  tagline: string;
  primaryHex: string;
  secondaryHex: string;
  skyHex: string;
  pathHex: string;
  accentHex: string;
}

export const SPORT_OPTIONS: readonly ThemeOption<SportThemeId>[] = [
  {
    id: 'cricket',
    label: 'Cricket',
    emoji: '🏏',
    tagline: 'Stadium floodlights, turf pitch & wickets',
    primaryHex: '#109E5B',
    secondaryHex: '#E8A812',
    skyHex: '#0E3B25',
    pathHex: '#136F42',
    accentHex: '#F5F3EE',
  },
  {
    id: 'football',
    label: 'Football',
    emoji: '⚽',
    tagline: 'Roaring stands, goalposts & striped pitch',
    primaryHex: '#146EF5',
    secondaryHex: '#109E5B',
    skyHex: '#0E2954',
    pathHex: '#167A3F',
    accentHex: '#F5F3EE',
  },
];

export const DESTINATION_OPTIONS: readonly ThemeOption<DestinationThemeId>[] = [
  {
    id: 'hills',
    label: 'Hills',
    emoji: '⛰️',
    tagline: 'Icy hills & glide on Ice Skates',
    primaryHex: '#0EA5E9',
    secondaryHex: '#E0F2FE',
    skyHex: '#0F2E42',
    pathHex: '#4FA3C7',
    accentHex: '#BAE6FD',
  },
  {
    id: 'city',
    label: 'City',
    emoji: '🌆',
    tagline: 'Skyscrapers & drive a City Car',
    primaryHex: '#6B2FA0',
    secondaryHex: '#146EF5',
    skyHex: '#0E152B',
    pathHex: '#1E213A',
    accentHex: '#38BDF8',
  },
  {
    id: 'village',
    label: 'Village',
    emoji: '🌳',
    tagline: 'Cottages, farms & ride a Bullock Cart',
    primaryHex: '#65A30D',
    secondaryHex: '#F59E0B',
    skyHex: '#233316',
    pathHex: '#6B5335',
    accentHex: '#FDE68A',
  },
  {
    id: 'beaches',
    label: 'Beaches',
    emoji: '🏖️',
    tagline: 'Ocean waves, palms & ride a Bicycle',
    primaryHex: '#06B6D4',
    secondaryHex: '#F59E0B',
    skyHex: '#0A3647',
    pathHex: '#D6A456',
    accentHex: '#67E8F9',
  },
];

export const CUISINE_OPTIONS: readonly ThemeOption<CuisineThemeId>[] = [
  {
    id: 'indian',
    label: 'Indian',
    emoji: '🇮🇳',
    tagline: 'Chole Bhature & colourful spice dhaba',
    primaryHex: '#F06418',
    secondaryHex: '#E8A812',
    skyHex: '#33170A',
    pathHex: '#B84314',
    accentHex: '#FCD34D',
  },
  {
    id: 'chinese',
    label: 'Chinese',
    emoji: '🥢',
    tagline: 'Steaming Noodles & glowing red lanterns',
    primaryHex: '#DF1F14',
    secondaryHex: '#E8A812',
    skyHex: '#2B0B0B',
    pathHex: '#8F1611',
    accentHex: '#FBBF24',
  },
  {
    id: 'italian',
    label: 'Italian',
    emoji: '🍕',
    tagline: 'Hot Pizza slice & trattoria piazza',
    primaryHex: '#109E5B',
    secondaryHex: '#DF1F14',
    skyHex: '#26180E',
    pathHex: '#9A6340',
    accentHex: '#F5F3EE',
  },
];

export const SUPERHERO_OPTIONS: readonly ThemeOption<SuperheroThemeId>[] = [
  {
    id: 'thor',
    label: 'Thor',
    emoji: '⚡',
    tagline: 'Lightning aura, Mjolnir hammer & thunder',
    primaryHex: '#0EA5E9',
    secondaryHex: '#E2E8F0',
    skyHex: '#071526',
    pathHex: '#1E3A5F',
    accentHex: '#38BDF8',
  },
  {
    id: 'hulk',
    label: 'Hulk',
    emoji: '💚',
    tagline: 'Gamma-green power, smash fists & shockwaves',
    primaryHex: '#16A34A',
    secondaryHex: '#7C3AED',
    skyHex: '#081D0F',
    pathHex: '#14532D',
    accentHex: '#4ADE80',
  },
  {
    id: 'iron-man',
    label: 'Iron Man',
    emoji: '🤖',
    tagline: 'Crimson-gold armor, arc reactor & thrusters',
    primaryHex: '#DF1F14',
    secondaryHex: '#E8A812',
    skyHex: '#1D0909',
    pathHex: '#7F1D1D',
    accentHex: '#FACC15',
  },
  {
    id: 'captain-america',
    label: 'Captain America',
    emoji: '🛡️',
    tagline: 'Star-spangled Vibranium shield & heroic stance',
    primaryHex: '#146EF5',
    secondaryHex: '#DF1F14',
    skyHex: '#09142B',
    pathHex: '#1E3A8A',
    accentHex: '#F8FAFC',
  },
];

export function getRoundThemeOption(
  config: PersonalizationConfig,
  roundIndex: number,
): ThemeOption<string> {
  if (roundIndex === 0) {
    return SPORT_OPTIONS.find((o) => o.id === config.sport) ?? SPORT_OPTIONS[0];
  }
  if (roundIndex === 1) {
    return DESTINATION_OPTIONS.find((o) => o.id === config.destination) ?? DESTINATION_OPTIONS[0];
  }
  if (roundIndex === 2) {
    return CUISINE_OPTIONS.find((o) => o.id === config.cuisine) ?? CUISINE_OPTIONS[0];
  }
  return SUPERHERO_OPTIONS.find((o) => o.id === config.superhero) ?? SUPERHERO_OPTIONS[0];
}
