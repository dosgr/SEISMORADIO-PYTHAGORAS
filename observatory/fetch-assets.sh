#!/bin/bash
set -e
base=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson
fetch(){ curl -fsSL --retry 2 -m 35 "$1" -o "observatory/upstream/$2"; }
fetch "$base/ne_50m_admin_0_countries.geojson" world.json &
fetch "$base/ne_10m_admin_0_countries.geojson" detail.json &
fetch "https://registry.npmjs.org/leaflet/-/leaflet-1.9.4.tgz" leaflet.tgz &
fetch "https://raw.githubusercontent.com/fraxen/tectonicplates/master/GeoJSON/PB2002_boundaries.json" plates.json &
fetch "https://raw.githubusercontent.com/fraxen/tectonicplates/master/LICENSE" plates-license.txt &
for pid in $(jobs -p); do wait "$pid"; done
