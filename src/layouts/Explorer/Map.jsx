import { useRef, useEffect, useState, useLayoutEffect } from "react";
import { MapContainer, TileLayer, Marker, Tooltip } from "react-leaflet";
import { useMap } from "react-leaflet/hooks";
import { Icon } from "leaflet";
import getConfig from "@/config";
import "leaflet/dist/leaflet.css";
import { useNavigate } from "react-router";

import { useFilteredGigListPath } from "@/searchParams";

import {
  useCurrentLocationSettings,
  useMapVenues,
  useGigSearchParams,
} from "@/hooks/api";

const mapPinThemeForVenue = (venue) => {
  const {
    themes: { default: defaultTheme, series: seriesThemes },
  } = getConfig();
  const themeableSeries = venue.gigSeries?.find(
    (series) => seriesThemes[series],
  );
  return seriesThemes[themeableSeries] ?? defaultTheme;
};
const VenueMarkers = () => {
  const { data: venues } = useMapVenues();
  const { locationId } = useGigSearchParams();
  const navigate = useNavigate();
  const gigListPath = useFilteredGigListPath();

  const handleMarkerClick = async (venue) => {
    const newVenueFilters = venue.selected ? [] : [venue.id];
    // use the venue's location attribute to filter the venues too
    await navigate(gigListPath({ venueIds: newVenueFilters, locationId }));
  };
  const customIcon = (venue) => {
    const { savedMapPin, defaultMapPin } = mapPinThemeForVenue(venue);
    const iconUrl = venue.hasSavedGigs ? savedMapPin : defaultMapPin;
    return new Icon({
      iconUrl,
      iconSize: [45, 45],
    });
  };
  return (
    <>
      {venues
        // venues the current filters rule out are hidden rather than dimmed:
        // grey pins were hard to see on the dark tiles and read as clickable
        .filter((venue) => venue.showAsActive)
        .map((venue) => {
          const latitude = parseFloat(venue.latitude);
          const longitude = parseFloat(venue.longitude);

          if (!isNaN(latitude) && !isNaN(longitude)) {
            const position = [latitude, longitude];

            return (
              <Marker
                key={venue.id}
                position={position}
                icon={customIcon(venue)}
                eventHandlers={{ click: () => handleMarkerClick(venue) }}
              >
                <Tooltip>{venue.name}</Tooltip>
              </Marker>
            );
          }
          return null;
        })}
    </>
  );
};

// todo: map positioner could be a bit more smart - it should update the position only if it really needs to - so if i move
// the map it does not randomly wiggle it back to where it was
const MapPositioner = () => {
  const map = useMap();
  useEffect(() => {
    if (!map.getContainer()) return;

    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });

    observer.observe(map.getContainer());

    return () => {
      observer.disconnect(); // Clean up on unmount
    };
  }, [map]);
  const {
    data: mapSettings,
    dataLoaded,
    isLoading,
  } = useCurrentLocationSettings();
  const [currentMapSettings, setCurrentMapSettings] = useState(null);

  useEffect(() => {
    if (dataLoaded || currentMapSettings == null) {
      setCurrentMapSettings((previous) => {
        if (previous?.mapCenter.join() != mapSettings?.mapCenter.join()) {
          return mapSettings;
        }
        return previous;
      });
    }
  }, [mapSettings, dataLoaded, setCurrentMapSettings, currentMapSettings]); // Only run when location changes
  useLayoutEffect(() => {
    if (map && currentMapSettings) {
      const defaultPosition = currentMapSettings.mapCenter;
      const defaultZoom = currentMapSettings.zoom;
      map.setView(defaultPosition, defaultZoom, { animate: true });
    }
  }, [currentMapSettings, map]);
  if (import.meta.env.MODE == "development") {
    return (
      <div className="absolute right-0 top-0 z-400">
        Map centering info Location set center
        <ul>
          <li>location: {currentMapSettings?.caption}</li>
          <li>center: {currentMapSettings?.mapCenter?.join(",")}</li>
          <li>default zoom: {currentMapSettings?.defaultZoom}</li>
          <li>has loaded {dataLoaded.toString()}</li>
          <li>is loading {isLoading.toString()}</li>
        </ul>
      </div>
    );
  }
  return null;
};

const Map = () => {
  const mapRef = useRef();

  // todo : avoid hardcoded styles ?
  return (
    <MapContainer ref={mapRef} className="map-container">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <VenueMarkers />
      <MapPositioner />
    </MapContainer>
  );
};

export default Map;
