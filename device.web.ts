import { initial } from "./core";
export const load = async () => initial;
export const save = async () => {};
export const schedule = async () => "web";
export function send(name: string, value: string) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([value]));
  a.download = name;
  a.click();
}
export const recovered = false;
export const hasProtection = () => false;
export const status = async () => ({
  allowed: false,
  count: 0,
  last: undefined,
});
export const hasCheckpoint = () => false;
