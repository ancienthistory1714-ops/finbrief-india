import {readFileSync} from 'node:fs'
import {urls,names,parse} from './parser.mjs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const page = read('index.html')
const questions = JSON.parse(read('questions.json'))
const snapshot = JSON.parse(read('snapshot.json'))
const cache = {}

export default {async fetch(req){
let path=new URL(req.url).pathname
if(path==='/manifest.webmanifest')return Response.json({name:'Finbrief India',short_name:'Finbrief',start_url:'/',display:'standalone',theme_color:'#102e2b',background_color:'#faf9f4',icons:[{src:'/icon.svg',sizes:'any',type:'image/svg+xml'}]})
if(path==='/icon.svg')return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#103831" rx="22"/><path d="M25 75V25H78M25 49H61" stroke="#dbfa79" stroke-width="13"/></svg>',{headers:{'Content-Type':'image/svg+xml'}})
if(path==='/feed'){
let data=await Promise.all(urls.map(async(url,i)=>{
if(process.env.OFFLINE==='1')return {items:[],time:0}
if(cache[i]?.time>Date.now()-600000)return cache[i]
try{
let r=await fetch(url,{signal:AbortSignal.timeout(14000)})
if(r.ok){let html=await r.text(),items=parse(html,i)
if(items.length||(i===1&&html.includes('<item>')))return cache[i]={items,time:Date.now()}}
}catch{}
return cache[i]||{items:[],time:0}
}))
return Response.json(data,{headers:{'Cache-Control':'no-store'}})}
if(path!=='/')return new Response('Not found',{status:404})
return new Response(page.replace('/*BOOT*/',()=>JSON.stringify({snapshot,urls,names,questions}).replaceAll('<','\\u003c')),{headers:{'Content-Type':'text/html;charset=utf-8'}})
}}
