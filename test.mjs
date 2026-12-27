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

test('rank by relevance and return at most three passages', () => {
  const notes = ['pump A', 'pump B', 'pump C', 'pump vibration'].join('\n');
  const results = retrieve(notes, 'pump vibration');
  assert.deepEqual(results.map(hit => hit.passage), [4, 1, 2]);
  assert.ok(results[0].score > results[1].score);
});

test('ignore blank lines in Windows-style notes', () => {
  const [hit] = retrieve('Motor status\r\n  \r\n  Pression élevée  \r\n', 'PRESSION');
  assert.equal(hit.passage, 2);
  assert.equal(hit.text, 'Pression élevée');
});

test('forecast accepts decimal MAD, deficits and Windows CSV rows', () => {
  const csv = ['0,0.10', '0.30,0.30', '1.10,1', '1.20,1', '1.30,1'].join('\r\n');
  assert.deepEqual(forecast(csv).net, [-0.1, 0, 0.1, 0.2, 0.3]);
  assert.throws(() => forecast(csv.replace('0.10', '0.105')));
});

test('cash flow history accepts 5 through 120 complete months', () => {
  const rows = count => '20,10\n'.repeat(count);
  for (const count of [4, 121]) assert.throws(() => forecast(rows(count)));
  for (const count of [5, 120]) {
    const result = forecast(rows(count));
    assert.deepEqual(result.next, [10, 10, 10]);
    assert.equal(result.mae, 0);
    assert.equal(result.naive, 0);
  }
});
