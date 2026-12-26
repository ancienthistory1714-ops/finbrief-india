import test from 'node:test'
import assert from 'node:assert/strict'
import {parse,urls} from './parser.mjs'
import app from './app.mjs'
import archive from './snapshot.json' with {type:'json'}
import bank from './questions.json' with {type:'json'}

const rss = url => '<item><title><![CDATA[Bank &amp; credit]]></title><link>'+url+'</link><pubDate>Mon, 14 Dec 2026 12:00:00 +0530</pubDate></item>'
test('RBI RSS normalizes titles and dates',()=>{
  const [item]=parse(rss('https://www.rbi.org.in/a'),0)
  assert.equal(item.title,'Bank & credit')
  assert.equal(item.date,Date.UTC(2026,11,14))
})
test('rejects unrelated hosts and unsafe schemes',()=>{
  for(const url of ['https://rbi.org.in.invalid/', 'https://www.sebi.gov.in/a','javascript://rbi.org.in/a'])
    assert.deepEqual(parse(rss(url),0),[])
})
test('SEBI HTML resolves relative links',()=>{
  const [item]=parse('<tr><td>Dec 14, 2026</td><td><a href="/legal/a">Circular A</a></td></tr>',6)
  assert.equal(item.url,'https://www.sebi.gov.in/legal/a')
  assert.equal(item.kind,'Circular')
})
test('archive contains only distinct official links',()=>{
  assert.equal(new Set(archive.map(x=>x.url)).size,archive.length)
  for(const item of archive) {
    assert.match(item.url,/^https:\/\/www\.(rbi\.org\.in|sebi\.gov\.in)\//)
    assert.ok(item.title && Number.isFinite(item.date))
  }
})
test('every question has a stable source and four different options',()=>{
  assert.ok(bank.length>=5)
  assert.equal(new Set(bank.map(x=>x.id)).size,bank.length)
  for(const q of bank) {
    assert.ok(archive.some(x=>x.url===q.url))
    assert.equal(q.answers.length,4)
    assert.equal(new Set(q.answers).size,4)
  }
})
test('offline feed and page work without network',async()=>{
  process.env.OFFLINE='1'
  const get=path=>app.fetch(new Request('http://localhost'+path))
  const feeds=await (await get('/feed')).json()
  assert.equal(feeds.length,urls.length)
  assert.ok(feeds.every(f=>f.time===0 && !f.items.length))
  assert.ok(!(await (await get('/')).text()).includes('/*BOOT*/'))
  assert.equal((await get('/.env')).status,404)
})
