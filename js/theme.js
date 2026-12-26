// Colours for everything drawn on a canvas. The rest of the page takes its colours from css/style.css.

const THEME = {
  grades: ["#ffffff", "#bfe0ff", "#6db8ff", "#2f8bff", "#1c5cff", "#7c8cff", "#ff4a5a"],   // A to G
  backdrop: ["#000000", "#04070f", "#0a1c44", "#06122e"],
  good: "#2f8bff", second: "#bfe0ff", all: "#626a78",
  bad: "#ff4a5a", badText: "#ff9aa3", paid: "#3d6fd6", open: "#3b4252",
  bronze: "#86a3d6", soft: "#aeb8c8", grey: "#9aa6ba", line: "#1f2a40"
};

// Sizes come from the stylesheet, so text on a canvas matches the text around it
const SCALE = {};
function measure() {
  const css = getComputedStyle(document.documentElement), read = name => parseFloat(css.getPropertyValue(name));
  SCALE.big = read("--s"); SCALE.text = read("--t"); SCALE.wide = read("--wide");
}
measure();
addEventListener("resize", measure);
