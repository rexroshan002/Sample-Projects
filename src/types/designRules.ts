export interface ExtractedColor {
  value: string;
  hex: string;
  count: number;
  role: string;
  contrastInk: '#ffffff' | '#111111';
}

export interface ExtractedToken {
  name: string;
  value: string;
  category: 'color' | 'typography' | 'spacing' | 'motion' | 'other';
  isColor: boolean;
}

export interface CraftCheck {
  label: string;
  passed: boolean;
  detail: string;
}

export interface ProjectDesignRules {
  projectDir: string;
  title: string;
  archetype: string;
  themeMode: 'Light' | 'Dark' | 'Light + Dark';
  stats: {
    htmlFiles: number;
    cssFiles: number;
    jsFiles: number;
    assetFiles: number;
    totalLines: number;
    tokenCount: number;
  };
  colors: ExtractedColor[];
  tokens: ExtractedToken[];
  typography: {
    fontFamilies: string[];
    googleFonts: string[];
    fluidScales: string[];
    sizeSamples: string[];
  };
  layout: {
    patterns: string[];
    breakpoints: string[];
    maxWidths: string[];
  };
  motion: {
    keyframes: string[];
    easings: string[];
    effects: string[];
  };
  interactions: string[];
  craftChecks: CraftCheck[];
  markdown: string;
}
