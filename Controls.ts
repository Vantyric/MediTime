import type { ReactNode } from "react";
export type Controls = {
  t: (ar: string, en: string) => string;
  b: (label: string, action: () => unknown, on?: boolean) => ReactNode;
  l: (text: string, size?: number, color?: string) => ReactNode;
  row: (...items: ReactNode[]) => ReactNode;
  box: (...items: ReactNode[]) => ReactNode;
  input: (
    label: string,
    value: string,
    change: (v: string) => void,
  ) => ReactNode;
};
