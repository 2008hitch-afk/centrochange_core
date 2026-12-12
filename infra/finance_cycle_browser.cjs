const assert = require('node:assert/strict')
const path = require('node:path')
const {checkSupplier} = require('./finance_supplier_browser.cjs')

async function open(page, center, section) {
  const url = new URL(page.url())
  assert.equal(url.origin,'http://centrochange.local:8099')
  url.pathname='/premium'; url.search=''; url.searchParams.set('center',center)
  url.hash=section
  await page.goto(url.href)
}

async function select(page, field, value, label) {
  const input=page.getByRole('combobox',{name:field,exact:true})
  await input.click()
  if(label)await input.fill(label)
  const list=page.getByRole('listbox')
  await list.locator('[role="option"]').filter({hasText:label || ''}).first().waitFor()
  const selected=list.locator('[data-value='+JSON.stringify(value)+']')
  await selected.click()
}

async function checkFinance(browser, fixture, {contextFor,login,artifacts}) {
  const f=fixture.finance
  for(const width of [390,1440]){
    const context=await contextFor(browser,width)
    try{
      const page=await context.newPage()
      await login(page,fixture.users.director)
      await open(page,f.center,'Finanza')
      await page.getByRole('tab',{name:'Incassi e crediti'}).click()
      await select(page,'Paziente',f.patient,f.label)
      const ledger=page.getByRole('region',{name:'Incassi e crediti del paziente'})
      await ledger.getByText(/^4 sedute da saldare · 166,00/).waitFor()
      await ledger.screenshot({path:path.join(artifacts,'incassi-166-'+(width===390?'mobile':'desktop')+'.png'),animations:'disabled'})
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth))
      if(width===1440){
        for(const appt of f.sessions)await ledger.getByLabel('Seleziona '+appt).check()
        await ledger.getByLabel('Operazione').selectOption('payment_and_invoice')
        await ledger.getByLabel('Metodo di pagamento').selectOption(f.mode)
        await ledger.getByLabel('Causale').fill('Pagamento cumulativo sintetico browser')
        const posted=page.waitForResponse(r=>r.url().endsWith('finance.patient_billing.process') && r.request().method()==='POST')
        await ledger.getByRole('button',{name:'Registra pagamento e genera fattura',exact:true}).click()
        const res=await posted
        assert.equal(res.status(),200)
        const accounting=(await res.json()).message
        assert.ok(accounting.invoice && accounting.payments.length===1)
        await ledger.getByText(/^0 sedute da saldare · 0,00/).waitFor()
        const native=await page.evaluate(async name=>{
          const response=await fetch('/api/method/centrochange_core.finance.receivables.position?'+new URLSearchParams({name}))
          if(!response.ok)throw new Error('Native invoice position unavailable')
          return (await response.json()).message
        },accounting.invoice)
        assert.equal(Number(native.total),166);assert.equal(Number(native.outstanding),0)
        await page.getByRole('tab',{name:'Compensi professionisti'}).click()
        await select(page,'Professionista',f.practitioner)
        const panel=page.getByRole('region',{name:'Compensi professionisti'})
        const row=panel.getByLabel('Seleziona seduta '+f.sessions[0])
        await row.check()
        await panel.getByRole('button',{name:'Autorizza selezione'}).click()
        const dialog=page.getByRole('dialog',{name:'Autorizza compensi'})
        await dialog.getByLabel('Motivazione della decisione').fill('Liquidazione sintetica browser')
        const decision=page.waitForResponse(r=>r.url().endsWith('finance.compensation.decide'))
        await dialog.getByRole('button',{name:'Conferma autorizzazione'}).click()
        assert.equal((await decision).status(),200)
        await panel.getByRole('button',{name:'Apri prospetto'}).first().click()
        const details=page.getByRole('dialog',{name:'Prospetto compensi'})
        const published=page.waitForResponse(r=>r.url().endsWith('finance.compensation.publish'))
        await details.getByRole('button',{name:'Pubblica per il professionista'}).click()
        assert.equal((await published).status(),200)
      }
      await checkSupplier(page,{evidenceDir:artifacts})
    } finally {await context.close()}
  }
  const personal=await contextFor(browser,390)
  try {
    const page=await personal.newPage()
    await login(page,fixture.users.professional)
    await open(page,f.center,'I miei compensi')
    const panel=page.getByRole('region',{name:'Compensi professionisti'})
    await panel.getByRole('heading',{name:'I miei compensi'}).waitFor()
    await panel.getByRole('button',{name:'Apri prospetto'}).first().click()
    const detail=page.getByRole('dialog',{name:'Prospetto compensi'})
    await detail.getByText(/Pubblicato nell’area personale/).waitFor()
    assert.equal(await panel.getByRole('button',{name:'Nuova condizione'}).count(),0)
    await detail.screenshot({path:path.join(artifacts,'compensi-personali-mobile.png'),animations:'disabled'})
  } finally {await personal.close()}
}

module.exports={checkFinance}
