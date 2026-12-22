import test from 'node:test';
import assert from 'node:assert/strict';
import {run,sample} from './app.mjs';
test('retrieves annual leave policy with source citation',()=>{const r=run(sample);assert.equal(r.citations[0].documentId,'leave-policy');assert.match(r.answer,/24 days/);});
test('abstains on missing evidence',()=>assert.equal(run({...sample,query:'quasar spectroscopy'}).citations.length,0));
test('rejects duplicate source ids and invalid limits',()=>{assert.throws(()=>run({...sample,documents:[sample.documents[0],sample.documents[0]]}));assert.throws(()=>run({...sample,topK:0}));});
test('chunks long documents and retains later evidence',()=>{const r=run({query:'nebula',documents:[{id:'long',text:'word '.repeat(150)+'nebula'}]});assert.equal(r.citations[0].documentId,'long');assert.ok(r.citations[0].chunk>0);});
