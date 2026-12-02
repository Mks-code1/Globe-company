import { EASE } from "./motion";

/** Mutable copies of EASE for Motion's `transition={{ ease }}` (it does not accept readonly tuples). */
type Bezier = [number, number, number, number];

export const motionEase = {
  expo: [...EASE.expo] as Bezier,
  standard: [...EASE.standard] as Bezier,
  inOut: [...EASE.inOut] as Bezier,
};
