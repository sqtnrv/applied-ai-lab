import test from 'node:test';
import assert from 'node:assert/strict';
import {train,forecast,retrieve} from './models.mjs';
test('simulator is repeatable and beats always-negative on held-out data',()=>{
  const m=train();
  assert.equal(m.correct,train().correct);
  assert.ok(m.correct>m.baseline);
  assert.ok(m.predict(40,0,0)<m.predict(100,10,2000));
});
test('cash flow extrapolates linear data without look-ahead',()=>{
  const f=forecast('1,2\n2,2\n3,2\n4,2\n5,2');
  assert.deepEqual(f.next,[4,5,6]);
  assert.equal(f.mae,0);
  assert.equal(f.naive,1);
  assert.equal(forecast('1,0\n2,0\n3,0\n4,0\n10,0').mae,2.5);
});
test('incomplete, blank and malformed inputs fail',()=>{
  for(const s of ['1,2','1,2\n'.repeat(4)+'3,','1,2\n'.repeat(4)+'3,X'])assert.throws(()=>forecast(s));
});
test('passage numbers, unicode tokens and unmatched queries',()=>{
  assert.equal(retrieve('pressure\nÉnergie thermique','énergie')[0].passage,2);
  assert.deepEqual(retrieve('pump','gasket'),[]);
  assert.deepEqual(retrieve('',''),[]);
});
