import {readFile} from 'node:fs/promises';
import {createState,generatePhrase} from '../src/atlas.mjs';

const [greece] = JSON.parse(await readFile(new URL('../tests/archive-inputs.json',import.meta.url)));
let state=createState(38412,'universal','meditation');
for(let frame=0;frame<4;frame++){
  const result=generatePhrase(state,greece);
  console.log(JSON.stringify(result.phrase));
  state=result.state;
}
