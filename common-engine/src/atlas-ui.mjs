// SPDX-License-Identifier: AGPL-3.0-only
import {atlasChannels,categories} from './atlas-catalog.mjs';

export function renderAtlasOptions(select,lang) {
  const prior=select.value;
  for(const old of select.querySelectorAll('optgroup[data-atlas]'))old.remove();
  for(const [category,label] of Object.entries(categories)){
    if(category==='original')continue;
    const group=document.createElement('optgroup');
    group.dataset.atlas=category;
    group.label=label[lang];
    for(const [id,channel] of Object.entries(atlasChannels)){
      if(channel.category===category)group.append(new Option(channel[lang],id));
    }
    select.append(group);
  }
  if(prior)select.value=prior;
}
