export type ThemeKey =
  | "obsidiana-oro"
  | "noche-cobre"
  | "medianoche-jade"
  | "carbon-rojo"
  | "azul-artdeco"
  | "arena-negra"
  | "pizarra-lima";

type ThemeDefinition = {
  key: ThemeKey;
  label: string;
  pageBg: string;
  publicBg: string;
  glow1: string;
  glow2: string;
  vars: Record<string, string>;
};

export const THEMES: ThemeDefinition[] = [
  {
    key: "obsidiana-oro",
    label: "Obsidiana Oro",
    pageBg: "#0b0a0e",
    publicBg:
      "radial-gradient(1200px circle at 20% -10%, #19141e 0, #0f0c12 45%, #09070c 100%)",
    glow1: "#2b1f2f",
    glow2: "#3a2a1f",
    vars: {
      "--ink": "#f7f3ea",
      "--accent": "#d6b36a",
      "--accent-strong": "#caa356",
      "--accent-2": "#7a5c2e",
      "--panel": "#151017",
      "--panel-strong": "#1d1620",
      "--stroke": "#2a2230",
      "--muted": "#b5a99a",
    },
  },
  {
    key: "noche-cobre",
    label: "Noche Cobre",
    pageBg: "#0b0f13",
    publicBg:
      "radial-gradient(1200px circle at 20% -10%, #1c222a 0, #12171d 45%, #0b0f13 100%)",
    glow1: "#2b2018",
    glow2: "#3b2a1e",
    vars: {
      "--ink": "#f1f5f9",
      "--accent": "#c17c54",
      "--accent-strong": "#b46f48",
      "--accent-2": "#9a5c3b",
      "--panel": "#151c22",
      "--panel-strong": "#1b232b",
      "--stroke": "#2a3440",
      "--muted": "#a7b0bf",
    },
  },
  {
    key: "medianoche-jade",
    label: "Medianoche Jade",
    pageBg: "#0a1112",
    publicBg:
      "radial-gradient(1200px circle at 20% -10%, #162022 0, #0e1517 45%, #0a1112 100%)",
    glow1: "#163332",
    glow2: "#1a2a23",
    vars: {
      "--ink": "#e9f0f0",
      "--accent": "#2dd4bf",
      "--accent-strong": "#22c3af",
      "--accent-2": "#138a76",
      "--panel": "#141e20",
      "--panel-strong": "#192426",
      "--stroke": "#243235",
      "--muted": "#9fb1b1",
    },
  },
  {
    key: "carbon-rojo",
    label: "Carbon Rojo",
    pageBg: "#0d0c10",
    publicBg:
      "radial-gradient(1200px circle at 20% -10%, #20161c 0, #141116 45%, #0d0c10 100%)",
    glow1: "#2b1a1f",
    glow2: "#3a1b22",
    vars: {
      "--ink": "#f4f2f7",
      "--accent": "#ff6b5a",
      "--accent-strong": "#ff5544",
      "--accent-2": "#a13a34",
      "--panel": "#1a151b",
      "--panel-strong": "#211a22",
      "--stroke": "#2f2531",
      "--muted": "#b3a8ba",
    },
  },
  {
    key: "azul-artdeco",
    label: "Azul ArtDeco",
    pageBg: "#0a0f1a",
    publicBg:
      "radial-gradient(1200px circle at 20% -10%, #141c2d 0, #0f1522 45%, #0a0f1a 100%)",
    glow1: "#1a2340",
    glow2: "#1f2a52",
    vars: {
      "--ink": "#edf0f6",
      "--accent": "#7aa2ff",
      "--accent-strong": "#6794ff",
      "--accent-2": "#3c5fa8",
      "--panel": "#141b2c",
      "--panel-strong": "#192238",
      "--stroke": "#26314a",
      "--muted": "#a7b4c8",
    },
  },
  {
    key: "arena-negra",
    label: "Arena Negra",
    pageBg: "#0e0d0b",
    publicBg:
      "radial-gradient(1200px circle at 20% -10%, #1d1b17 0, #12110e 45%, #0e0d0b 100%)",
    glow1: "#2a241a",
    glow2: "#332a1d",
    vars: {
      "--ink": "#f4efe7",
      "--accent": "#caa36a",
      "--accent-strong": "#b9915a",
      "--accent-2": "#8c6a3d",
      "--panel": "#1b1915",
      "--panel-strong": "#211f1a",
      "--stroke": "#2e2a24",
      "--muted": "#b0a597",
    },
  },
  {
    key: "pizarra-lima",
    label: "Pizarra Lima",
    pageBg: "#0c0f0d",
    publicBg:
      "radial-gradient(1200px circle at 20% -10%, #141a16 0, #0f1311 45%, #0c0f0d 100%)",
    glow1: "#1f2a20",
    glow2: "#273224",
    vars: {
      "--ink": "#eef3ee",
      "--accent": "#a3e635",
      "--accent-strong": "#93d129",
      "--accent-2": "#597a22",
      "--panel": "#161b17",
      "--panel-strong": "#1c231d",
      "--stroke": "#27302a",
      "--muted": "#a5b3a6",
    },
  },
];

export function getTheme(key?: string) {
  return (
    THEMES.find((theme) => theme.key === key) ??
    THEMES.find((theme) => theme.key === "obsidiana-oro")!
  );
}

export function getThemeKeys() {
  return THEMES.map((theme) => theme.key);
}
