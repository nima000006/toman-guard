import assert from 'node:assert/strict';
import test from 'node:test';
import {parseAmount,compareRial} from '../src/core.ts';
const inputs:[string,string,unknown][]=[
 ['۱۵۰٬۰۰۰','toman',{normalized:150000n,rial:1500000n}],
 ['١٬٥٠٠٬٠٠٠','rial',{normalized:1500000n,rial:1500000n}],
 ['1,500,000','rial',{normalized:1500000n,rial:1500000n}],
 [' ۰۰۰۰۱۲۳ ','rial',{normalized:123n,rial:123n}],
 ['0','toman',{normalized:0n,rial:0n}],
 ['9007199254740993','toman',{normalized:9007199254740993n,rial:90071992547409930n}],
 ['1','','missing-unit'], ['1','IRR','missing-unit'], ['','rial','missing-number'],
 ['1,50','toman','invalid-number'], ['1,000٬000','toman','invalid-number'],
 ['١٫٥','rial','invalid-number'], ['2e5','rial','invalid-number'],
 ['-2','toman','invalid-number'], ['1 000','rial','invalid-number'],
 ['۱۵۰ تومان','toman','invalid-number'], ['1\n000','rial','invalid-number'],
 ['1'.repeat(31),'toman','too-large']
];
for(const [raw,unit,out] of inputs) test('parse '+JSON.stringify(raw)+' / '+unit,()=>assert.deepEqual(parseAmount(raw,unit),typeof out==='string'?{error:out}:out));
const cases:[bigint,bigint,string,bigint][] = [[1500000n,1500000n,'match',0n],[1500000n,15000000n,'ten-times',13500000n],[1500000n,150000n,'one-tenth',-1350000n],[1500000n,1500001n,'mismatch',1n],[0n,1n,'mismatch',1n],[0n,0n,'match',0n]];
for(const [a,b,kind,delta] of cases) test('compare '+a+' / '+b,()=>assert.deepEqual(compareRial(a,b),{kind,delta}));
