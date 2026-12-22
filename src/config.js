import { mapValues, merge } from "lodash-es";
// using vite's glob function to dyamically load all the asset images in src/assets
const imageModules = import.meta.glob("./assets/**/*.{png,jpg,jpeg,svg,gif}", {
  eager: true,
  query: "?url",
  import: "default",
});

// path is path relative to src/assets
const getImageUrl = (relativeImagePath) => {
  const path = `./assets/${relativeImagePath}`;
  return imageModules[path] || null;
};

// Convert {"blah": "file.svg"} to {"blah": "/assets--whatever/file.svg"}
const resolveImageAssets = (imageNames) => {
  return mapValues(imageNames, getImageUrl);
};

const resolveThemeImages = ({
  default: defaults,
  series: seriesCustomised,
}) => {
  return {
    default: resolveImageAssets(defaults),
    series: mapValues(seriesCustomised, resolveImageAssets),
  };
};

// wind back some less than useful naming conventions to use js-friendly ones
const adaptLegacyConfigKeys = (obj) => {
  const result = {};

  for (const key in obj) {
    const newKey = key.includes("_")
      ? key.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase())
      : key;

    result[newKey] = obj[key];
  }
  return result;
};

const BASE_CONFIG = {
  rootPath: import.meta.env.VITE_LML_ROOT_PATH || "/",
  gigsEndpoint: "https://api.lml.live/gigs",
  actsEndpoint: "https://api.lml.live/acts",
  venuesEndpoint: "https://api.lml.live/venues",
  gaProject: "G-8TKSCK99CN",
  defaultLocation: "anywhere",
  allowSelectLocation: false,
  // the page that embeds the explorer supplies these in window.APP_CONFIG
  allLocations: [],
  themes: {
    default: {
      defaultMapPin: "mapPins/default-pin.png",
      savedMapPin: "mapPins/default-pin-saved.png",
    },
    series: {}, // no map pin customisations by default for series gigs
  },
};

const createAppConfig = () => {
  const merged = merge(BASE_CONFIG, adaptLegacyConfigKeys(window.APP_CONFIG));
  merged.themes = resolveThemeImages(merged.themes);
  return merged;
};

// this config is loaded once - still global mutable tho so careful...
const APP_CONFIG = createAppConfig();
export default () => {
  return APP_CONFIG;
};
