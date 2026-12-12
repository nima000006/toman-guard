import React, {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {parseAmount,compareRial} from './core.ts';
import type {InputError} from './core.ts';
const errors: Record<InputError,string> = {'missing-unit':'واحد مبلغ را انتخاب کن.','missing-number':'مبلغ را وارد کن.','invalid-number':'فقط عدد صحیح بدون علامت بنویس. جداکنندهٔ سه‌رقمی (٬ یا ,) اختیاری است.','too-large':'حداکثر ۳۰ رقم مجاز است.'};
const fa = new Intl.NumberFormat('fa-IR');
const messages = {match:['مبلغ‌ها یکی هستند','هر دو مبلغ پس از تبدیل به ریال برابرند.'],'ten-times':['مبلغ ارسالی ۱۰ برابر است','واحد یا محل تبدیل مبلغ را دوباره بررسی کن.'],'one-tenth':['مبلغ ارسالی یک‌دهم است','واحد یا محل تبدیل مبلغ را دوباره بررسی کن.'],mismatch:['مبلغ‌ها فرق دارند','مبلغ نمایش‌داده‌شده با مبلغ ارسالی یکسان نیست.']};
const examples = [['۱۵۰٬۰۰۰','toman','۱٬۵۰۰٬۰۰۰','rial'],['۱۵۰٬۰۰۰','toman','۱۵٬۰۰۰٬۰۰۰','rial'],['۱۵۰٬۰۰۰','toman','۱۵۰٬۰۰۰','rial']];
type Field = 'ui'|'api';
type Issue = {which:Field; error:InputError};
function App(){
 const [vals, setVals]=useState(['','','','']);
 const [result,setResult]=useState<{ui:bigint; api:bigint; serial:number}|null>(null);
 const [issues,setIssues]=useState<Issue[]>([]);
 const surface=useRef<HTMLElement>(null), revision=useRef(0), target=useRef('');
 useEffect(()=>{ if (issues.length) document.getElementById(target.current)?.focus(); else if(result) surface.current?.focus(); },[issues,result]);
 const change = (i:number,v:string)=>{setVals(xs=>xs.map((x,j)=>i===j?v:x));setResult(null);setIssues([])};
 const submit = (ev:React.FormEvent)=>{ev.preventDefault(); const a=parseAmount(vals[0],vals[1]), b=parseAmount(vals[2],vals[3]); const e:Issue[]=[];
 if ('error' in a) e.push({which:'ui',error:a.error});
 if ('error' in b) e.push({which:'api',error:b.error});
 if (e.length) target.current=e[0].which+(e[0].error==='missing-unit'?'-unit':'-amount');
 setIssues(e);
 setResult('rial' in a && 'rial' in b ? {ui:a.rial,api:b.rial,serial:++revision.current}:null);
 };
 const compare = result ? compareRial(result.ui,result.api):null;
 return <main className="shell">
 <header className="hero"><span className="tag">ابزار آزمایشی پرداخت · آفلاین</span><h1>Toman Guard</h1><p>قبل از پرداخت، مبلغی که کاربر می‌بیند و مبلغی که به درگاه می‌فرستی با یک واحد بسنج.</p></header>
 <section className="sample" aria-labelledby="sample-title"><h2 id="sample-title">با یک نمونه شروع کن</h2><div className="pills">{['تبدیل درست','ارسال ۱۰ برابر','ارسال یک‌دهم'].map((s,i)=><button type="button" className="pill" key={s} onClick={()=>{setVals([...examples[i]]);setResult(null);setIssues([]);document.getElementById('ui-amount')?.focus();}}>{s}</button>)}</div></section>
 <form onSubmit={submit} noValidate aria-label="مقایسهٔ مبلغ‌ها"><div className="fields">{(['ui','api'] as const).map((field,n)=>{
 const i=n*2, err=issues.find(x=>x.which===field)?.error, unitBad=err==='missing-unit', amountBad=!!err&&!unitBad;
 return <fieldset key={field}><legend>{n===0?'۱. مبلغ در رابط کاربری':'۲. مبلغ ارسالی به درگاه'}</legend>
 <label htmlFor={field+'-amount'}>مبلغ</label><input id={field+'-amount'} dir="ltr" inputMode="numeric" autoComplete="off" maxLength={60} placeholder="۱۵۰٬۰۰۰" value={vals[i]} onChange={e=>change(i,e.target.value)} aria-invalid={amountBad||undefined} aria-describedby={amountBad?field+'-error':undefined}/>
 <label htmlFor={field+'-unit'}>واحد</label><select id={field+'-unit'} value={vals[i+1]} onChange={e=>change(i+1,e.target.value)} aria-invalid={unitBad||undefined} aria-describedby={unitBad?field+'-error':undefined}><option value="">انتخاب واحد</option><option value="toman">تومان</option><option value="rial">ریال</option></select>
 {err&&<p className="field-error" id={field+'-error'}>{errors[err]}</p>}</fieldset>})}</div>
 <div className="actions"><button type="submit" className="primary">مقایسهٔ مبلغ‌ها</button><button type="button" className="clear" onClick={()=>{setVals(['','','','']);setResult(null);setIssues([]);document.getElementById('ui-amount')?.focus();}}>پاک کردن</button></div>
 </form>
 {result&&compare&&<section tabIndex={-1} ref={surface} className={'result '+(compare.kind==='match'?'good':'warn')} aria-labelledby="verdict" key={result.serial}>
 <span className="eyebrow">نتیجهٔ مقایسه</span><h2 id="verdict">{messages[compare.kind][0]}</h2><p>{messages[compare.kind][1]}</p>
 <dl>{[['رابط کاربری',result.ui],['درگاه',result.api],['اختلاف (درگاه منهای رابط)',compare.delta]].map(([label,v])=><div key={String(label)}><dt>{label}</dt><dd><bdi>{fa.format(v as bigint)}</bdi> ریال</dd></div>)}</dl></section>}
 <footer>هر تومان = ۱۰ ریال در این ابزار. مبلغ‌ها روی دستگاه تو می‌مانند. این ابزار جای تست درگاه واقعی را نمی‌گیرد.</footer>
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>);
