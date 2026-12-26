export const colors = {
  background: "#ffffff",
  foreground: "#161613",
  "muted-foreground": "#535350",
  primary: "#084777",
  "primary-foreground": "#ffffff",
  destructive: "#c2050b",
};
export const text = {
  base: { fontSize: 16, lineHeight: 24 },
  "2xl": { fontSize: 24, lineHeight: 40 },
};
// as const가 없으면 RN의 fontWeight 타입과 맞지 않는다.
export const fontWeight = { medium: 500, semibold: 600 } as const;
export const radius = { lg: 8 };
