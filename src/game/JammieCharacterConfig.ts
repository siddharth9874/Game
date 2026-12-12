export type JammieFlavorId =
  | 'strawberry'
  | 'marmalade'
  | 'grape'
  | 'blueberry'
  | 'lime'
  | 'gold';

export type JammieExpressionId = 'grin' | 'shades' | 'hyped' | 'focused';

export type JammieHeadgearId = 'jar-lid' | 'headband' | 'cap' | 'crown';

export interface JammieCustomization {
  name: string;
  flavor: JammieFlavorId;
  expression: JammieExpressionId;
  headgear: JammieHeadgearId;
}

export interface JammieFlavorOption {
  id: JammieFlavorId;
  label: string;
  bodyHex: string;
  lidHex: string;
  accentHex: string;
  shoeHex: string;
}

export const JAMMIE_FLAVORS: JammieFlavorOption[] = [
  {
    id: 'marmalade',
    label: 'Marmalade',
    bodyHex: '#F06418',
    lidHex: '#F5F3EE',
    accentHex: '#FFF7ED',
    shoeHex: '#DF1F14',
  },
  {
    id: 'strawberry',
    label: 'Vermilion',
    bodyHex: '#DF1F14',
    lidHex: '#F5F3EE',
    accentHex: '#FECACA',
    shoeHex: '#111111',
  },
  {
    id: 'grape',
    label: 'Royal Plum',
    bodyHex: '#6B2FA0',
    lidHex: '#F5F3EE',
    accentHex: '#DDD6FE',
    shoeHex: '#DF1F14',
  },
  {
    id: 'blueberry',
    label: 'Cobalt Blue',
    bodyHex: '#146EF5',
    lidHex: '#F5F3EE',
    accentHex: '#BFDBFE',
    shoeHex: '#F06418',
  },
  {
    id: 'lime',
    label: 'Emerald',
    bodyHex: '#109E5B',
    lidHex: '#F5F3EE',
    accentHex: '#DCFCE7',
    shoeHex: '#111111',
  },
  {
    id: 'gold',
    label: 'Honey Gold',
    bodyHex: '#E8A812',
    lidHex: '#F5F3EE',
    accentHex: '#FEF9C3',
    shoeHex: '#DF1F14',
  },
];

export const JAMMIE_EXPRESSIONS: Array<{ id: JammieExpressionId; label: string }> = [
  { id: 'grin', label: 'Wide Eyes' },
  { id: 'shades', label: 'Heart Shades' },
  { id: 'hyped', label: 'Star Eyes' },
  { id: 'focused', label: 'Game Face' },
];

export const JAMMIE_HEADGEARS: Array<{ id: JammieHeadgearId; label: string }> = [
  { id: 'jar-lid', label: 'Classic Cap' },
  { id: 'headband', label: 'Shop Awning' },
  { id: 'cap', label: 'Headphones' },
  { id: 'crown', label: 'Champ Crown' },
];

export const DEFAULT_JAMMIE_CUSTOMIZATION: JammieCustomization = {
  name: 'Jammie',
  flavor: 'marmalade',
  expression: 'grin',
  headgear: 'jar-lid',
};

const CUSTOMIZATION_STORAGE_KEY = 'kinetic12_jammie_custom_v1';

export function getFlavorOption(flavor: JammieFlavorId): JammieFlavorOption {
  return JAMMIE_FLAVORS.find((f) => f.id === flavor) ?? JAMMIE_FLAVORS[0];
}

export function loadJammieCustomization(): JammieCustomization {
  try {
    const raw = window.localStorage.getItem(CUSTOMIZATION_STORAGE_KEY);
    if (!raw) return DEFAULT_JAMMIE_CUSTOMIZATION;
    const parsed = JSON.parse(raw) as Partial<JammieCustomization>;
    return {
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.slice(0, 14) : 'Jammie',
      flavor: JAMMIE_FLAVORS.some((f) => f.id === parsed.flavor)
        ? (parsed.flavor as JammieFlavorId)
        : DEFAULT_JAMMIE_CUSTOMIZATION.flavor,
      expression: JAMMIE_EXPRESSIONS.some((e) => e.id === parsed.expression)
        ? (parsed.expression as JammieExpressionId)
        : DEFAULT_JAMMIE_CUSTOMIZATION.expression,
      headgear: JAMMIE_HEADGEARS.some((h) => h.id === parsed.headgear)
        ? (parsed.headgear as JammieHeadgearId)
        : DEFAULT_JAMMIE_CUSTOMIZATION.headgear,
    };
  } catch {
    return DEFAULT_JAMMIE_CUSTOMIZATION;
  }
}

export function saveJammieCustomization(cfg: JammieCustomization): void {
  try {
    window.localStorage.setItem(CUSTOMIZATION_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage errors
  }
}
