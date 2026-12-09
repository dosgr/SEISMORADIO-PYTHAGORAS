import {readFile} from 'node:fs/promises';
const sourceApp = new URL('../../radio/', import.meta.url);
const file = name => readFile(new URL(name, sourceApp));
const json = async name => JSON.parse(await file(name));
const {parse} = await import(new URL('vendor/seismo-mseed.js', sourceApp));
const {analyze, select} = await import(new URL('src/seismic.js', sourceApp));
const catalog = await json('data/stations.json');
const {data} = await json('data/archive/fixture-manifest.json');
const records = [];
for (const manifest of data) {
  const traces = parse(await file('data/archive/' + manifest.file), false);
  for (const entry of manifest.channels) {
    const row = catalog.find(candidate => candidate.id === entry.id && candidate.provider === manifest.provider);
    const bytes = Buffer.concat(traces.filter(trace => trace.id === entry.id).map(trace => trace.raw));
    records.push(await analyze(bytes, row, Date.parse(manifest.window_start), [], {
      historic: true, url: manifest.source_url,
    }));
  }
}
export {records};
export const snapshots = ['greece', 'global'].map(mode => select(records, mode));
