import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import app from './app.mjs'

// Minimal DOM for exercising the page logic without network or browser dependencies.
class Element {
  children = []
  value = ''
  classList = {contains:()=>false, add(){}}
  set innerHTML(html) { const link=new Element(); link.append(new Element()); this.children=[link,new Element()] }
  get firstChild(){return this.children[0]}
  get lastChild(){return this.children.at(-1)}
  querySelector(){return new Element()}
  replaceChildren(){this.children=[]}
  append(child){this.children.push(child)}
  prepend(child){this.children.unshift(child)}
  showModal(){this.open=true}
  scrollIntoView(){}
  click(){this.onclick?.()}
}

test('search, export, bookmark, quiz and review schedule',async()=>{
  const page=await (await app.fetch(new Request('http://localhost/'))).text()
  const nodes={},localStorage={}
  const document={
    getElementById:id=>nodes[id]??=new Element(),
    createElement:()=>new Element(),
    addEventListener(){}
  }
  let file
  vm.runInNewContext(page.split('<script>')[1].split('</script>')[0],{
    document,localStorage,fetch:async()=>({json:async()=>[]}),
    Blob,URL:{createObjectURL:blob=>{file=blob}},setTimeout(){},setInterval(){}
  })
  nodes.q.value='rural'
  nodes.q.oninput()
  nodes.exportFeed.click()
  const rows=JSON.parse(await file.text())
  assert.ok(rows.length && rows.every(row=>/rural/i.test(row.title)))
  nodes.list.firstChild.lastChild.click()
  assert.equal(JSON.parse(localStorage.saved).length,1)
  nodes.daily.click()
  for(let i=0;i<5;i++){
    nodes.panel.children.find(e=>e.className==='option').click()
    nodes.panel.lastChild.click()
  }
  assert.equal(nodes.panel.firstChild.textContent,'Session complete')
  const state=JSON.parse(localStorage.finStudy)
  assert.equal(Object.keys(state.queue).length,5)
  for(const entry of Object.values(state.queue))assert.ok([1,3].includes(entry.next-entry.last))
  nodes.review.click()
  assert.equal(nodes.panel.children[1].textContent,'Nothing due today')
})
