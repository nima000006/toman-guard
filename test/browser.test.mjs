import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {chromium,devices} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
let browser;
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});console.log('Chromium '+browser.version())});
after(async()=>await browser?.close());
const file=pathToFileURL(resolve('dist/Toman-Guard.html')).href;
const compare = page => page.getByRole('button',{name:'مقایسهٔ مبلغ‌ها'});
const verdict = page => page.locator('#verdict');
async function open(run, opts={}) {
 const page=await browser.newPage(opts), errors=[], net=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('request',req=>{if(/^https?:/.test(req.url()))net.push(req.url())});
 try {await page.goto(file);await compare(page).waitFor(); await run(page);assert.deepEqual(errors,[]);assert.deepEqual(net,[]);} finally {await page.close();}
}
for(const [example,expected] of [['تبدیل درست','مبلغ‌ها یکی هستند'],['ارسال ۱۰ برابر','مبلغ ارسالی ۱۰ برابر است'],['ارسال یک‌دهم','مبلغ ارسالی یک‌دهم است']]){
 test('offline example: '+example,()=>open(async p=>{await p.getByRole('button',{name:example}).click();await compare(p).click();await verdict(p).waitFor();assert.equal(await verdict(p).textContent(),expected);assert.equal(await p.locator('.result').evaluate(x=>document.activeElement===x),true);}));
}
test('missing units reject and focus the first bad control',()=>open(async p=>{
 await p.locator('#ui-amount').fill('150000');await p.locator('#api-amount').fill('1500000');
 await compare(p).focus();await p.keyboard.press('Enter');await p.locator('#ui-error').waitFor();
 assert.equal(await p.locator('#ui-unit').getAttribute('aria-invalid'),'true');
 assert.equal(await p.locator('#api-unit').getAttribute('aria-invalid'),'true');
 assert.equal(await p.locator('#ui-unit').evaluate(x=>document.activeElement===x),true);
 assert.equal(await verdict(p).count(),0);
}));
test('malformed fractional and decimal input has no verdict; clear removes errors',()=>open(async p=>{
 await p.getByRole('button',{name:'تبدیل درست'}).click();
 await p.locator('#ui-amount').fill('۱٫۵');await compare(p).click();await p.locator('#ui-error').waitFor();
 assert.equal(await p.locator('#ui-amount').getAttribute('aria-invalid'),'true');
 assert.equal(await p.locator('#ui-amount').evaluate(x=>document.activeElement===x),true);
 await p.getByRole('button',{name:'پاک کردن'}).click();assert.equal(await p.locator('#ui-error').count(),0);
 assert.equal(await p.locator('#api-unit').inputValue(),'');
}));
test('edit invalidates old verdict and mobile layout stays inside viewport',()=>open(async p=>{
 await p.getByRole('button',{name:'تبدیل درست'}).tap();await compare(p).tap();await verdict(p).waitFor();
 await p.locator('#api-amount').fill('1,500,001');assert.equal(await verdict(p).count(),0);
 await compare(p).tap();await verdict(p).waitFor();assert.equal(await verdict(p).textContent(),'مبلغ‌ها فرق دارند');
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth),true);
 assert.equal(await p.locator('html').getAttribute('dir'),'rtl');
},{...devices['iPhone SE'],defaultBrowserType:undefined, viewport:{width:320,height:640}, offline:true}));
