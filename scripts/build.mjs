import {build} from 'esbuild';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const bundle = await build({entryPoints:['src/index.tsx'],bundle:true,write:false,format:'iife',jsx:'automatic',minify:true,legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'},target:['es2022']});
const script = bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const style = await readFile('src/style.css','utf8');
await mkdir('dist',{recursive:true});
await writeFile('dist/Toman-Guard.html','<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>Toman Guard | بررسی مبلغ درگاه</title><style>'+style+'</style><div id="root"></div><noscript>برای مقایسهٔ مبلغ، جاوااسکریپت مرورگر را فعال کن.</noscript><script>'+script+'</script></html>');
