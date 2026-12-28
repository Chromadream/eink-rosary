export type PrayerId =
  | 'signOfCross'
  | 'creed'
  | 'ourFather'
  | 'hailMary'
  | 'gloryBe'
  | 'blessedBe'
  | 'fatima'
  | 'hailHolyQueen'
  | 'closing';

/** 'mystery' is the step that announces the mystery; it has no prayer text. */
export type StepId = PrayerId | 'mystery';

export type Section = 'opening' | 'decade' | 'closing';

/** The order of prayers. Each language defines its own. */
export type PrayerForm = Record<Section, readonly StepId[]>;

/** A place in the rosary that means the same in every prayer form. */
export interface Position {
  section: Section;
  /** 0 to 4 inside a decade, otherwise 0. */
  decade: number;
  id: StepId;
  /** 1 for the first time this prayer appears in its section or decade. */
  occurrence: number;
}

export interface Step extends Position {
  /** How often this prayer appears in its section or decade. */
  total: number;
}
