# Earthquakes in Greece and Worldwide

Open **Earthquakes in Greece and Worldwide** before or during listening. The existing `#greece-seismology` link still opens the section. The default is the Greek region over the past 24 hours. Worldwide mode provides geographic windows for the continents and allows free navigation.

Use the time, magnitude and depth filters. The table sorts by time, magnitude or depth. Click a row to centre the map and see the coordinates, depth, magnitude type, Greek and UTC times and official record. Countries are inferred from the mapped land polygon and can be unavailable for offshore or boundary epicentres. The numbers and colours describe the reported magnitude. Statistics apply to the available catalogue and filters.

Plate boundaries and plate polygons are optional. The Pacific Ring of Fire and Mediterranean shortcuts move the viewport and show boundaries. The vector basemap and plates are local and do not require a map account or subscription.

## Sources and refresh

The Greek region uses EMSC SeismicPortal, with USGS as a fallback. Worldwide uses USGS, with EMSC as a fallback. The selected catalogue is replaced when the fallback takes over. Revisions within a provider retain the newest version for the same official ID. The NOA Geodynamic Institute remains an official reference link. Its tested API request timed out from the test environment.

The app refreshes every 120 seconds while this section is visible in an active tab. Manual refresh has a minimum 10-second interval, and reconnecting prompts a refresh. Where a suitable USGS summary feed is unavailable, the bounded FDSN query requests up to 3,000 records. The app identifies the source, last successful retrieval and possibly truncated results. Small-event coverage and publishing delays differ by source.

## Offline

**Prepare for Offline Use** includes the basemap and both languages. IndexedDB retains the latest successful catalogue per installation, region and time range. Offline views identify saved data and state when it was retrieved. Newer earthquakes can be missing. If the selection has no saved catalogue, the map remains usable and describes the lack of available data.

The observatory catalogue is for education and information. The music uses a separate waveform pipeline. Follow the relevant authorities for protection guidance, early warnings, tsunami alerts and official hazard assessments.

Sources · [EMSC API](https://www.seismicportal.eu/fdsnws/event/1/redoc) · [USGS feeds](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php) · [NOA Geodynamic Institute](https://bbnet.gein.noa.gr/bbnet2/index/en/1) · [EPPO](https://oasp.gr/) · [Civil Protection](https://civilprotection.gov.gr/en/odigies-prostasias/seismoi).
