export const MAP_WIDTH = 1280;
export const MAP_HEIGHT = 954;

export const ORIGINAL_MAP_SRC = './assets/aistudio/____________95309154.png';
export const ORIGINAL_LEGEND_SRC = './assets/aistudio/____________11100377.png';
export const EASTER_SEAL_SRC = './assets/aistudio/____________bf623221.png';

export interface SecretMicroLabel {
  id: string;
  text: string;
  x: number;
  y: number;
  rotate?: number;
  hasPin?: boolean;
  size?: number;
}

export interface SecretHoverZone {
  id: string;
  title: string;
  quote: string;
  points: Point[];
  isAntarctica?: boolean;
}

export const SECRET_MICRO_LABELS: SecretMicroLabel[] = [
  { id: 'sm-trench', text: 'Viperr Trench', x: 1038, y: 378, rotate: -14, size: 7.4 },
  { id: 'sm-strait', text: 'Kai Angel Strait', x: 274, y: 696, rotate: 9, size: 7.2 },
  { id: 'sm-arch', text: '9mice Archipelago', x: 1106, y: 468, rotate: -4, size: 7.0 },
  { id: 'sm-sound', text: 'RR Sound', x: 392, y: 222, rotate: 11, size: 7.2 },
  { id: 'sm-sahara', text: '00 / RR', x: 492, y: 312, rotate: -3, hasPin: true, size: 6.8 },
  { id: 'sm-taiga', text: '00 / RR', x: 874, y: 128, rotate: 2, hasPin: true, size: 6.6 },
  { id: 'sm-hm2', text: 'Heavy Metal 2', x: 785, y: 545, rotate: -5, hasPin: true, size: 7.0 },
];

export const SECRET_HOVER_ZONES: SecretHoverZone[] = [
  {
    id: 'sz-bermuda',
    title: 'ARCHIVE 9M / ACCESS DENIED',
    quote: 'Бермудская аномалия · координаты 00°9\'M утрачены в 2007°RR',
    points: [
      [212, 266], [268, 262], [254, 314], [198, 304],
    ],
  },
  {
    id: 'sz-greenland',
    title: '«Здесь нет географии — только архив»',
    quote: 'Гренландия · 2007°RR · Heavy Metal 2 протокол активен',
    points: [
      [392, 62], [468, 62], [486, 118], [442, 162], [388, 128],
    ],
  },
  {
    id: 'sz-antarctica',
    title: 'TERRA INCOGNITA RR // 00·9M',
    quote: 'Антарктический свод · трижды коснись льда для снятия печати',
    isAntarctica: true,
    points: [
      [220, 822], [520, 790], [835, 810], [1045, 868], [1040, 922], [200, 925],
    ],
  },
];

export type TaskId = 'task1' | 'task2' | 'task3' | 'task4' | 'task5' | 'task6';

export type Point = [number, number];

export interface PolygonRegion {
  id: string;
  label: string;
  group?: string;
  points: Point[];
  note?: string;
}

export interface CityMarker {
  id: string;
  name: string;
  population: string;
  x: number;
  y: number;
  r: number;
  labelX: number;
  labelY: number;
  anchor: 'start' | 'end' | 'middle';
  color: 'red' | 'black';
  leader?: boolean;
  rotate?: number;
}

export interface GenderLabel {
  id: string;
  text: string;
  fullName: string;
  group: 'male' | 'female';
  targetX: number;
  targetY: number;
  labelX: number;
  labelY: number;
  anchor: 'start' | 'end' | 'middle';
  leader?: boolean;
  rotate?: number;
}

export interface PeopleRegion {
  id: string;
  name: string;
  points: Point[];
  labelX: number;
  labelY: number;
  anchor: 'start' | 'end' | 'middle';
  rotate?: number;
  size?: number;
}

export interface TaskMeta {
  id: TaskId;
  number: number;
  title: string;
  shortTitle: string;
  summary: string;
  swatches: {
    label: string;
    kind: 'hatch-graphite' | 'dot-red' | 'dot-black' | 'fill-green' | 'fill-blue' | 'text-male' | 'text-female' | 'dash-line' | 'hatch-orange' | 'hatch-amber';
    color?: string;
  }[];
  items: string[];
}

// =============================================================================
// TASK 1: High Population Density (Diagonal graphite pencil hatching)
// =============================================================================
export const DENSITY_REGIONS: PolygonRegion[] = [
  {
    id: 'd-east-china',
    label: 'Восточный Китай',
    points: [
      [907, 250], [931, 252], [935, 267], [938, 281], [947, 297],
      [945, 314], [937, 326], [916, 339], [897, 334], [894, 312],
      [897, 286], [901, 264],
    ],
  },
  {
    id: 'd-korea',
    label: 'Корея',
    points: [
      [943, 249], [952, 250], [958, 268], [954, 275], [947, 273], [945, 260],
    ],
  },
  {
    id: 'd-japan-honshu',
    label: 'Япония (Хонсю)',
    points: [
      [982, 247], [991, 256], [992, 268], [986, 274], [974, 278],
      [964, 278], [961, 272], [974, 263], [980, 254],
    ],
  },
  {
    id: 'd-japan-kyushu',
    label: 'Япония (Кюсю и Сикоку)',
    points: [
      [956, 282], [967, 281], [964, 293], [957, 291],
    ],
  },
  {
    id: 'd-japan-hokkaido',
    label: 'Япония (Хоккайдо)',
    points: [
      [980, 224], [993, 232], [991, 241], [981, 240],
    ],
  },
  {
    id: 'd-india',
    label: 'Индия',
    points: [
      [757, 304], [776, 305], [786, 318], [804, 323], [819, 326],
      [822, 336], [798, 355], [787, 381], [777, 400], [768, 384],
      [758, 355], [749, 338], [744, 325], [750, 313],
    ],
  },
  {
    id: 'd-bangladesh',
    label: 'Бангладеш',
    points: [
      [818, 318], [834, 320], [837, 336], [824, 338], [817, 329],
    ],
  },
  {
    id: 'd-java',
    label: 'о. Ява (Индонезия)',
    points: [
      [903, 473], [944, 478], [946, 487], [904, 482],
    ],
  },
  {
    id: 'd-vietnam-coast',
    label: 'Побережье Вьетнама',
    points: [
      [897, 348], [909, 357], [917, 374], [924, 385], [918, 398],
      [909, 398], [907, 385], [902, 367], [895, 355],
    ],
  },
  {
    id: 'd-philippines-n',
    label: 'Филиппины (Лусон)',
    points: [
      [954, 353], [963, 360], [966, 377], [957, 379], [952, 364],
    ],
  },
  {
    id: 'd-philippines-s',
    label: 'Филиппины (Минданао и Висайи)',
    points: [
      [964, 383], [978, 391], [981, 412], [968, 411], [961, 396],
    ],
  },
  {
    id: 'd-uk',
    label: 'Великобритания',
    points: [
      [517, 166], [527, 174], [528, 194], [516, 198], [512, 186], [515, 173],
    ],
  },
  {
    id: 'd-benelux-de',
    label: 'Нидерланды, Бельгия, Германия',
    points: [
      [539, 185], [552, 179], [569, 180], [571, 206], [551, 208], [538, 199],
    ],
  },
  {
    id: 'd-north-italy',
    label: 'Северная Италия',
    points: [
      [549, 211], [568, 211], [571, 223], [554, 224], [548, 217],
    ],
  },
  {
    id: 'd-us-northeast',
    label: 'Северо-Восток США',
    points: [
      [226, 224], [254, 211], [264, 222], [244, 236], [229, 246], [221, 234],
    ],
  },
  {
    id: 'd-nile-delta',
    label: 'Дельта Нила (Египет)',
    points: [
      [619, 286], [635, 286], [635, 296], [628, 304], [622, 296],
    ],
  },
  {
    id: 'd-nigeria-coast',
    label: 'Побережье Нигерии',
    points: [
      [496, 391], [526, 392], [526, 404], [500, 405], [495, 399],
    ],
  },
  {
    id: 'd-se-brazil',
    label: 'Юго-восток Бразилии',
    points: [
      [260, 545], [290, 553], [282, 574], [257, 570], [251, 556],
    ],
  },
];

// =============================================================================
// TASK 2: 10+ Largest Urban Agglomerations (Scaled red & black circles)
// =============================================================================
export const MAJOR_CITIES: CityMarker[] = [
  {
    id: 'c-tokyo',
    name: 'Токио',
    population: '37,1 млн',
    x: 989,
    y: 268,
    r: 6.2,
    labelX: 1000,
    labelY: 264,
    anchor: 'start',
    color: 'red',
  },
  {
    id: 'c-delhi',
    name: 'Дели',
    population: '33,8 млн',
    x: 769,
    y: 315,
    r: 5.8,
    labelX: 765,
    labelY: 303,
    anchor: 'middle',
    color: 'red',
  },
  {
    id: 'c-shanghai',
    name: 'Шанхай',
    population: '29,9 млн',
    x: 943,
    y: 299,
    r: 5.4,
    labelX: 954,
    labelY: 308,
    anchor: 'start',
    color: 'red',
  },
  {
    id: 'c-dhaka',
    name: 'Дакка',
    population: '23,9 млн',
    x: 827,
    y: 329,
    r: 4.9,
    labelX: 837,
    labelY: 324,
    anchor: 'start',
    color: 'red',
  },
  {
    id: 'c-saopaulo',
    name: 'Сан-Паулу',
    population: '22,8 млн',
    x: 274,
    y: 564,
    r: 4.8,
    labelX: 287,
    labelY: 571,
    anchor: 'start',
    color: 'red',
  },
  {
    id: 'c-cairo',
    name: 'Каир',
    population: '22,6 млн',
    x: 628,
    y: 294,
    r: 4.8,
    labelX: 616,
    labelY: 295,
    anchor: 'end',
    color: 'black',
  },
  {
    id: 'c-mexico',
    name: 'Мехико',
    population: '22,5 млн',
    x: 101,
    y: 323,
    r: 4.7,
    labelX: 89,
    labelY: 328,
    anchor: 'end',
    color: 'black',
  },
  {
    id: 'c-beijing',
    name: 'Пекин',
    population: '22,2 млн',
    x: 915,
    y: 253,
    r: 4.7,
    labelX: 906,
    labelY: 244,
    anchor: 'end',
    color: 'black',
  },
  {
    id: 'c-mumbai',
    name: 'Мумбаи',
    population: '21,7 млн',
    x: 761,
    y: 356,
    r: 4.5,
    labelX: 749,
    labelY: 363,
    anchor: 'end',
    color: 'black',
  },
  {
    id: 'c-osaka',
    name: 'Осака',
    population: '19,0 млн',
    x: 974,
    y: 274,
    r: 4.1,
    labelX: 968,
    labelY: 299,
    anchor: 'end',
    color: 'black',
    leader: true,
  },
  {
    id: 'c-newyork',
    name: 'Нью-Йорк',
    population: '19,8 млн',
    x: 246,
    y: 228,
    r: 4.2,
    labelX: 259,
    labelY: 237,
    anchor: 'start',
    color: 'black',
  },
];

// =============================================================================
// TASK 3: Population Growth Rates (Green = High growth, Blue-Violet = Low/Decline)
// =============================================================================
export const HIGH_GROWTH_COUNTRIES: PolygonRegion[] = [
  {
    id: 'hg-mali',
    label: 'Мали',
    group: 'Африка',
    points: [
      [468, 338], [496, 350], [495, 376], [477, 383], [459, 379], [453, 366], [464, 356],
    ],
  },
  {
    id: 'hg-niger',
    label: 'Нигер',
    group: 'Африка',
    points: [
      [496, 349], [532, 339], [536, 366], [514, 374], [495, 370],
    ],
  },
  {
    id: 'hg-chad',
    label: 'Чад',
    group: 'Африка',
    points: [
      [534, 338], [561, 343], [562, 381], [544, 396], [533, 384], [534, 364],
    ],
  },
  {
    id: 'hg-nigeria',
    label: 'Нигерия',
    group: 'Африка',
    points: [
      [495, 372], [532, 368], [532, 388], [517, 404], [496, 401],
    ],
  },
  {
    id: 'hg-drc',
    label: 'ДР Конго',
    group: 'Африка',
    points: [
      [548, 424], [586, 426], [598, 438], [598, 478], [582, 486], [559, 476], [540, 468],
    ],
  },
  {
    id: 'hg-uganda',
    label: 'Уганда',
    group: 'Африка',
    points: [
      [599, 424], [616, 424], [616, 443], [599, 442],
    ],
  },
  {
    id: 'hg-tanzania',
    label: 'Танзания',
    group: 'Африка',
    points: [
      [602, 445], [628, 445], [640, 468], [638, 488], [614, 486], [598, 468],
    ],
  },
  {
    id: 'hg-angola',
    label: 'Ангола',
    group: 'Африка',
    points: [
      [542, 476], [572, 478], [574, 513], [542, 515], [534, 494],
    ],
  },
  {
    id: 'hg-mozambique',
    label: 'Мозамбик',
    group: 'Африка',
    points: [
      [616, 486], [642, 486], [642, 504], [624, 526], [614, 558], [604, 556], [612, 518],
    ],
  },
  {
    id: 'hg-yemen',
    label: 'Йемен',
    group: 'Азия',
    points: [
      [664, 360], [678, 360], [696, 353], [691, 367], [669, 378], [663, 368],
    ],
  },
  {
    id: 'hg-afghanistan',
    label: 'Афганистан',
    group: 'Азия',
    points: [
      [723, 272], [744, 277], [748, 289], [732, 300], [720, 297], [718, 284],
    ],
  },
];

export const LOW_GROWTH_COUNTRIES: PolygonRegion[] = [
  {
    id: 'lg-russia-west',
    label: 'Россия (европейская часть)',
    points: [
      [626, 146], [642, 128], [670, 114], [701, 112], [701, 212],
      [656, 224], [639, 208], [628, 192], [619, 174], [620, 156],
    ],
  },
  {
    id: 'lg-russia-east',
    label: 'Россия (азиатская часть)',
    points: [
      [722, 110], [766, 96], [824, 88], [892, 92], [954, 102], [1012, 118],
      [1066, 134], [1052, 156], [1028, 152], [1012, 174], [992, 180],
      [974, 204], [956, 220], [928, 212], [886, 208], [842, 202],
      [800, 212], [760, 206], [722, 212],
    ],
  },
  {
    id: 'lg-ukraine',
    label: 'Украина',
    points: [
      [596, 198], [634, 198], [639, 216], [618, 222], [596, 213],
    ],
  },
  {
    id: 'lg-belarus',
    label: 'Беларусь',
    points: [
      [598, 176], [622, 176], [622, 196], [598, 196],
    ],
  },
  {
    id: 'lg-poland',
    label: 'Польша',
    points: [
      [571, 179], [597, 180], [597, 200], [571, 200],
    ],
  },
  {
    id: 'lg-romania',
    label: 'Румыния',
    points: [
      [592, 213], [613, 213], [613, 227], [592, 225],
    ],
  },
  {
    id: 'lg-bulgaria',
    label: 'Болгария',
    points: [
      [592, 227], [609, 227], [609, 238], [592, 236],
    ],
  },
  {
    id: 'lg-serbia',
    label: 'Сербия',
    points: [
      [581, 221], [592, 221], [592, 235], [581, 233],
    ],
  },
  {
    id: 'lg-greece',
    label: 'Греция',
    points: [
      [586, 235], [598, 235], [596, 255], [584, 248],
    ],
  },
  {
    id: 'lg-italy',
    label: 'Италия',
    points: [
      [552, 212], [567, 212], [571, 224], [585, 239], [579, 247], [562, 229], [551, 223],
    ],
  },
  {
    id: 'lg-germany',
    label: 'Германия',
    points: [
      [551, 178], [571, 179], [571, 207], [550, 207],
    ],
  },
  {
    id: 'lg-japan',
    label: 'Япония',
    points: [
      [982, 247], [991, 256], [992, 268], [986, 274], [974, 278],
      [964, 278], [961, 272], [974, 263], [980, 254],
    ],
  },
];

// =============================================================================
// TASK 4: Gender Ratio (Handwritten Cyrillic labels for Male / Female majority)
// =============================================================================
export const GENDER_LABELS: GenderLabel[] = [
  // Male majority (Persian Gulf)
  {
    id: 'g-saudi',
    text: 'Сауд. Аравия',
    fullName: 'Саудовская Аравия',
    group: 'male',
    targetX: 668,
    targetY: 332,
    labelX: 642,
    labelY: 334,
    anchor: 'middle',
    leader: false,
    rotate: -2,
  },
  {
    id: 'g-kuwait',
    text: 'Кувейт',
    fullName: 'Кувейт',
    group: 'male',
    targetX: 676,
    targetY: 308,
    labelX: 660,
    labelY: 299,
    anchor: 'end',
    leader: true,
  },
  {
    id: 'g-bahrain',
    text: 'Бахрейн',
    fullName: 'Бахрейн',
    group: 'male',
    targetX: 685,
    targetY: 320,
    labelX: 699,
    labelY: 292,
    anchor: 'start',
    leader: true,
  },
  {
    id: 'g-qatar',
    text: 'Катар',
    fullName: 'Катар',
    group: 'male',
    targetX: 690,
    targetY: 325,
    labelX: 709,
    labelY: 307,
    anchor: 'start',
    leader: true,
  },
  {
    id: 'g-uae',
    text: 'ОАЭ',
    fullName: 'Объединённые Арабские Эмираты',
    group: 'male',
    targetX: 699,
    targetY: 333,
    labelX: 724,
    labelY: 329,
    anchor: 'start',
    leader: true,
  },
  {
    id: 'g-oman',
    text: 'Оман',
    fullName: 'Оман',
    group: 'male',
    targetX: 710,
    targetY: 344,
    labelX: 719,
    labelY: 356,
    anchor: 'start',
    leader: true,
  },
  // Female majority (Baltics + Eastern Europe)
  {
    id: 'g-estonia',
    text: 'Эстония',
    fullName: 'Эстония',
    group: 'female',
    targetX: 604,
    targetY: 155,
    labelX: 590,
    labelY: 138,
    anchor: 'end',
    leader: true,
  },
  {
    id: 'g-latvia',
    text: 'Латвия',
    fullName: 'Латвия',
    group: 'female',
    targetX: 604,
    targetY: 164,
    labelX: 569,
    labelY: 153,
    anchor: 'end',
    leader: true,
  },
  {
    id: 'g-lithuania',
    text: 'Литва',
    fullName: 'Литва',
    group: 'female',
    targetX: 600,
    targetY: 173,
    labelX: 562,
    labelY: 167,
    anchor: 'end',
    leader: true,
  },
  {
    id: 'g-belarus',
    text: 'Беларусь',
    fullName: 'Беларусь',
    group: 'female',
    targetX: 610,
    targetY: 186,
    labelX: 625,
    labelY: 186,
    anchor: 'start',
    leader: false,
  },
  {
    id: 'g-ukraine',
    text: 'Украина',
    fullName: 'Украина',
    group: 'female',
    targetX: 615,
    targetY: 209,
    labelX: 617,
    labelY: 211,
    anchor: 'middle',
    leader: false,
  },
  {
    id: 'g-russia',
    text: 'Россия',
    fullName: 'Россия',
    group: 'female',
    targetX: 790,
    targetY: 145,
    labelX: 790,
    labelY: 146,
    anchor: 'middle',
    leader: false,
    rotate: -2,
  },
];

// =============================================================================
// TASK 5: Largest Peoples (Thin dashed pen outlines + handwritten Cyrillic names)
// =============================================================================
export const PEOPLES_REGIONS: PeopleRegion[] = [
  {
    id: 'p-chinese',
    name: 'китайцы (ханьцы)',
    points: [
      [874, 244], [936, 242], [954, 286], [950, 336], [902, 349], [866, 326], [859, 278],
    ],
    labelX: 893,
    labelY: 289,
    anchor: 'middle',
    rotate: -3,
    size: 12.5,
  },
  {
    id: 'p-hindustanis',
    name: 'хиндустанцы',
    points: [
      [750, 300], [790, 302], [812, 322], [802, 344], [766, 344], [744, 326],
    ],
    labelX: 778,
    labelY: 341,
    anchor: 'middle',
    rotate: 2,
    size: 11.2,
  },
  {
    id: 'p-bengalis',
    name: 'бенгальцы',
    points: [
      [811, 314], [839, 314], [842, 342], [814, 342],
    ],
    labelX: 830,
    labelY: 356,
    anchor: 'middle',
    rotate: 0,
    size: 11.2,
  },
  {
    id: 'p-americans',
    name: 'американцы США',
    points: [
      [96, 200], [190, 194], [262, 204], [268, 224], [218, 256], [176, 294],
      [136, 282], [96, 276], [76, 232],
    ],
    labelX: 152,
    labelY: 237,
    anchor: 'middle',
    rotate: -4,
    size: 13,
  },
  {
    id: 'p-brazilians',
    name: 'бразильцы',
    points: [
      [186, 442], [244, 444], [312, 480], [308, 514], [278, 560], [242, 584],
      [212, 540], [174, 492],
    ],
    labelX: 238,
    labelY: 488,
    anchor: 'middle',
    rotate: 4,
    size: 13.5,
  },
  {
    id: 'p-russians',
    name: 'русские',
    points: [
      [626, 138], [702, 120], [760, 122], [848, 128], [946, 146],
      [962, 196], [898, 206], [786, 198], [706, 206], [634, 198], [622, 162],
    ],
    labelX: 834,
    labelY: 168,
    anchor: 'middle',
    rotate: -2,
    size: 14,
  },
  {
    id: 'p-japanese',
    name: 'японцы',
    points: [
      [950, 224], [998, 224], [1001, 276], [964, 298], [948, 282],
    ],
    labelX: 1002,
    labelY: 236,
    anchor: 'start',
    rotate: -1,
    size: 12,
  },
];

// =============================================================================
// TASK 6: Urbanization (Orange-red hatch = High %, Yellow-amber hatch = Low % / Large pop.)
// =============================================================================
export const URBAN_HIGH_COUNTRIES: PolygonRegion[] = [
  {
    id: 'uh-usa',
    label: 'США',
    points: [
      [98, 202], [190, 196], [258, 206], [264, 220], [220, 246],
      [182, 284], [172, 296], [164, 274], [132, 276], [104, 276], [80, 232],
    ],
  },
  {
    id: 'uh-brazil',
    label: 'Бразилия',
    points: [
      [188, 444], [244, 444], [268, 456], [312, 480], [308, 504],
      [282, 536], [260, 560], [242, 580], [222, 558], [206, 524], [182, 502], [166, 472],
    ],
  },
  {
    id: 'uh-japan',
    label: 'Япония',
    points: [
      [981, 225], [994, 234], [992, 268], [974, 280], [958, 288], [956, 274], [978, 250],
    ],
  },
  {
    id: 'uh-uk',
    label: 'Великобритания',
    points: [
      [517, 166], [527, 174], [528, 194], [516, 198], [512, 186], [515, 173],
    ],
  },
  {
    id: 'uh-france',
    label: 'Франция',
    points: [
      [518, 200], [541, 198], [545, 222], [524, 226], [516, 214],
    ],
  },
  {
    id: 'uh-germany',
    label: 'Германия',
    points: [
      [551, 178], [571, 179], [571, 207], [550, 207],
    ],
  },
  {
    id: 'uh-russia-west',
    label: 'Россия (европейская)',
    points: [
      [626, 146], [642, 128], [670, 114], [701, 112], [701, 212],
      [656, 224], [639, 208], [628, 192], [619, 174], [620, 156],
    ],
  },
  {
    id: 'uh-russia-east',
    label: 'Россия (азиатская)',
    points: [
      [722, 110], [766, 96], [824, 88], [892, 92], [954, 102], [1012, 118],
      [1066, 134], [1052, 156], [1028, 152], [1012, 174], [992, 180],
      [974, 204], [956, 220], [928, 212], [886, 208], [842, 202],
      [800, 212], [760, 206], [722, 212],
    ],
  },
];

export const URBAN_LOW_COUNTRIES: PolygonRegion[] = [
  {
    id: 'ul-india',
    label: 'Индия',
    points: [
      [757, 304], [776, 305], [786, 318], [804, 323], [819, 326],
      [822, 336], [798, 355], [787, 381], [777, 400], [768, 384],
      [758, 355], [749, 338], [744, 325], [750, 313],
    ],
  },
  {
    id: 'ul-pakistan',
    label: 'Пакистан',
    points: [
      [738, 288], [758, 292], [760, 312], [744, 328], [728, 332], [724, 318], [732, 304],
    ],
  },
  {
    id: 'ul-bangladesh',
    label: 'Бангладеш',
    points: [
      [818, 318], [834, 320], [837, 336], [824, 338], [817, 329],
    ],
  },
  {
    id: 'ul-nigeria',
    label: 'Нигерия',
    points: [
      [495, 372], [532, 368], [532, 388], [517, 404], [496, 401],
    ],
  },
  {
    id: 'ul-indonesia-sumatra',
    label: 'Индонезия (Суматра)',
    points: [
      [866, 428], [880, 434], [902, 464], [898, 474], [882, 463], [864, 442],
    ],
  },
  {
    id: 'ul-indonesia-java',
    label: 'Индонезия (Ява)',
    points: [
      [903, 473], [944, 478], [946, 487], [904, 482],
    ],
  },
  {
    id: 'ul-indonesia-kalimantan',
    label: 'Индонезия (Калимантан)',
    points: [
      [924, 436], [950, 436], [954, 456], [936, 466], [922, 456],
    ],
  },
  {
    id: 'ul-indonesia-sulawesi',
    label: 'Индонезия (Сулавеси)',
    points: [
      [964, 436], [980, 444], [976, 468], [964, 464], [962, 448],
    ],
  },
];

// =============================================================================
// Task Metadata (for interactive sidebar + legend generation)
// =============================================================================
export const TASKS: TaskMeta[] = [
  {
    id: 'task1',
    number: 1,
    title: 'Плотность населения',
    shortTitle: 'Штриховка',
    summary: 'Косая штриховка простым карандашом на территориях с наибольшей плотностью населения.',
    swatches: [{ label: 'Наибольшая плотность', kind: 'hatch-graphite' }],
    items: [
      'Восточный Китай', 'Корея', 'Япония', 'Индия', 'Бангладеш',
      'о. Ява (Индонезия)', 'побережье Вьетнама', 'Филиппины',
      'Западная и Центральная Европа', 'Северо-Восток США',
      'дельта Нила (Египет)', 'побережье Нигерии', 'юго-восток Бразилии',
    ],
  },
  {
    id: 'task2',
    number: 2,
    title: 'Крупнейшие города мира',
    shortTitle: 'Агломерации',
    summary: 'Кружки разного размера (размер пропорционален численности) красной и чёрной ручкой.',
    swatches: [
      { label: 'Топ-5 (>22,7 млн)', kind: 'dot-red' },
      { label: '6–11 место', kind: 'dot-black' },
    ],
    items: [
      'Токио (37,1 млн)', 'Дели (33,8 млн)', 'Шанхай (29,9 млн)', 'Дакка (23,9 млн)',
      'Сан-Паулу (22,8 млн)', 'Каир (22,6 млн)', 'Мехико (22,5 млн)', 'Пекин (22,2 млн)',
      'Мумбаи (21,7 млн)', 'Нью-Йорк (19,8 млн)', 'Осака (19,0 млн)',
    ],
  },
  {
    id: 'task3',
    number: 3,
    title: 'Темпы роста населения',
    shortTitle: 'Рост / убыль',
    summary: 'Зелёным — самые высокие темпы роста, сине-фиолетовым — самые низкие / убыль.',
    swatches: [
      { label: 'Высокие темпы роста', kind: 'fill-green' },
      { label: 'Низкие темпы / убыль', kind: 'fill-blue' },
    ],
    items: [
      'Высокие: Нигер, Чад, Мали, ДРК, Уганда, Нигерия, Ангола, Танзания, Мозамбик, Йемен, Афганистан',
      'Низкие: Россия, Украина, Беларусь, Польша, Румыния, Болгария, Сербия, Греция, Италия, Германия, Япония',
    ],
  },
  {
    id: 'task4',
    number: 4,
    title: 'Половой состав',
    shortTitle: 'Пол',
    summary: 'Рукописные подписи стран с максимальной долей мужчин и женщин.',
    swatches: [
      { label: 'Преобладание мужчин', kind: 'text-male' },
      { label: 'Преобладание женщин', kind: 'text-female' },
    ],
    items: [
      'Мужчины: ОАЭ, Катар, Бахрейн, Оман, Кувейт, Саудовская Аравия',
      'Женщины: Латвия, Литва, Эстония, Украина, Россия, Беларусь',
    ],
  },
  {
    id: 'task5',
    number: 5,
    title: 'Крупнейшие народы',
    shortTitle: 'Народы',
    summary: 'Тонкие пунктирные границы основных районов проживания крупнейших народов мира.',
    swatches: [{ label: 'Граница проживания народа', kind: 'dash-line' }],
    items: [
      'китайцы (ханьцы)', 'хиндустанцы', 'американцы США',
      'бенгальцы', 'бразильцы', 'русские', 'японцы',
    ],
  },
  {
    id: 'task6',
    number: 6,
    title: 'Урбанизация',
    shortTitle: 'Горожане',
    summary: 'Цветная штриховка поверх стран с большой абсолютной численностью горожан.',
    swatches: [
      { label: 'Высокая доля горожан', kind: 'hatch-orange' },
      { label: 'Низкая доля горожан', kind: 'hatch-amber' },
    ],
    items: [
      'Высокая доля: США, Бразилия, Япония, Россия, Великобритания, Франция, Германия',
      'Низкая доля: Индия, Пакистан, Бангладеш, Нигерия, Индонезия',
    ],
  },
];

export const LEGEND_ENTRIES: {
  id: string;
  label: string;
  kind: TaskMeta['swatches'][number]['kind'];
}[] = [
  { id: 'l1', label: 'наибольшая плотность населения', kind: 'hatch-graphite' },
  { id: 'l2', label: '10 крупнейших городов мира (по числ.)', kind: 'dot-red' },
  { id: 'l3', label: 'высокие темпы роста населения', kind: 'fill-green' },
  { id: 'l4', label: 'низкие темпы роста / убыль', kind: 'fill-blue' },
  { id: 'l5', label: 'страны с преобл. мужчин (подписи)', kind: 'text-male' },
  { id: 'l6', label: 'страны с преобл. женщин (подписи)', kind: 'text-female' },
  { id: 'l7', label: 'границы крупнейших народов мира', kind: 'dash-line' },
  { id: 'l8', label: 'высокая доля горожан (США, РФ и др.)', kind: 'hatch-orange' },
  { id: 'l9', label: 'низкая доля горожан (Индия, Нигерия и др.)', kind: 'hatch-amber' },
];
