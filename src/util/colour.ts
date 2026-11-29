import { scaleSequentialSqrt } from "d3-scale";
import {
  interpolateOrRd,
  interpolateGreys,
  interpolateTurbo,
} from "d3-scale-chromatic";
import { Country } from "../lib/country";
import { polygonDistance } from "./distance";

const GREEN_SQUARE = "🟩";
const ORANGE_SQUARE = "🟧";
const RED_SQUARE = "🟥";
const WHITE_SQUARE = "⬜";
const YELLOW_SQUARE = "🟨";

export const MAX_DISTANCE = 15_000_000;

type ClueMode = "default" | "highContrast" | "rainbow";

type CluePalette = {
  mode: ClueMode;
  gradient: (value: number) => string;
  stops: string[];
  readingCopy: string;
  exampleCopy: string;
};

const STOP_VALUES = [0, 0.25, 0.5, 0.75, 1];

export function getCluePalette(
  highContrast: boolean,
  prideMode: boolean
): CluePalette {
  const mode: ClueMode = highContrast
    ? "highContrast"
    : prideMode
    ? "rainbow"
    : "default";
  const gradient =
    mode === "highContrast"
      ? interpolateGreys
      : mode === "rainbow"
      ? interpolateTurbo
      : interpolateOrRd;
  return {
    mode,
    gradient,
    stops: STOP_VALUES.map(value => gradient(value)),
    readingCopy:
      mode === "highContrast"
        ? "Colour Blind Mode uses a grayscale gradient. Darker shades mean you are closer."
        : mode === "rainbow"
        ? "Rainbow colors use a multicolor gradient. Compare the numeric distances when judging closeness."
        : "Pale colors are farther away, and orange to deep red means closer.",
    exampleCopy:
      mode === "highContrast"
        ? "These example clues use grayscale because Colour Blind Mode is enabled."
        : mode === "rainbow"
        ? "These example clues use the Rainbow colors gradient. Compare the distances with the colors."
        : "These default clue colors are the same in light and dark themes.",
  };
}

export const getColour = (
  guess: Country,
  answer: Country,
  highContrast: boolean,
  prideMode: boolean
) => {
  if (guess.properties?.TYPE === "Territory") {
    if (highContrast) return "white";
    return "#BBBBBB";
  }
  if (guess.properties.NAME === answer.properties.NAME) return "green";
  if (guess.proximity == null) {
    guess["proximity"] = polygonDistance(guess, answer);
  }
  const { gradient } = getCluePalette(highContrast, prideMode);
  const colorScale = scaleSequentialSqrt(gradient).domain([MAX_DISTANCE, 0]);
  return colorScale(guess.proximity);
};

export const getColourEmoji = (guess: Country, answer: Country) => {
  if (guess.properties.NAME === answer.properties.NAME) return GREEN_SQUARE;
  if (guess.proximity == null) {
    guess["proximity"] = polygonDistance(guess, answer);
  }
  const scale = guess.proximity / MAX_DISTANCE;
  if (scale < 0.1) {
    return RED_SQUARE;
  } else if (scale < 0.25) {
    return ORANGE_SQUARE;
  } else if (scale < 0.5) {
    return YELLOW_SQUARE;
  } else {
    return WHITE_SQUARE;
  }
};
