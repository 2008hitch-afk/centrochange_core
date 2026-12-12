import { useEffect, useRef, useState } from 'react'
import { displayDate, finance, money, requestKey, romeToday } from './api'
import { paymentMethodLabel } from './display_names'
import { Button, Empty, Modal, DateInput, Field, FormError, type Feedback } from './ui'

type Session = {
  appointment: string; date: string; center: string; service: string; practitioner_name: string
  tariff: number; invoiced: number; paid: number; remaining: number; adjustments: number
  invoice: string | null; draft: string | null; invoice_center: string | null; allocation_pending: boolean
}
type Receipt = {
  name: string; date: string; mode_of_payment: string; amount: number | null; native?: boolean; center: string; reason: string
  allocations: { appointment: string; appointment_date: string; service_label: string; cents: number }[]
  posting_pending?: boolean; reversed: boolean; reversal_of: string | null; payment: string | null
}
type Position = {
  patient: string; customer: string; sessions: Session[]; due_count: number; due_total: number; pending_posting_total?: number
  receipts: Receipt[]; methods: string[]; payment_labels?: Record<string,string>; related_patients: {name: string; label: string}[]; unallocated_count: number
}
type Action = 'payment' | 'invoice' | 'payment_and_invoice'
const actions: Record<Action, string> = { payment: 'Registra pagamento', invoice: 'Genera fattura', payment_and_invoice: 'Registra pagamento e genera fattura' }

export function PatientBilling({patient, center, canWrite, feedback, onChange}: {
  patient: string; center: string; canWrite: boolean; feedback: Feedback; onChange?: () => void
}) {
  const [version, setVersion] = useState(0)
  const [data, setData] = useState<Position | null>(null)
  const [family, setFamily] = useState<Position | null>(null)
  const [relative, setRelative] = useState('')
  const [selected, setSelected] = useState<Record<string, string>>({})
  const [mode, setMode] = useState('')
  const [reason, setReason] = useState('')
  const [date, setDate] = useState(romeToday)
  const [action, setAction] = useState<Action>('payment')
  const [pending, setPending] = useState<Receipt | null>(null)
  const [reverse, setReverse] = useState<Receipt | null>(null)
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [busy, setBusy] = useState(false)
  const [last, setLast] = useState<{invoice: string | null; receipts: string[]; payments: string[]}|null>(null)
  const identity = useRef({payload: '', key: ''})
  useEffect(() => {
    let current = true
    setData(null); setSelected({}); setRelative(''); setFamily(null); setError(''); setLoadError(''); setReverse(null); setPending(null)
    if (!patient || !center) return
    finance<Position>('patient_billing.position',{patient,center}).then(r => {
      if (current) { setData(r); setMode(r.methods.length === 1 ? r.methods[0] : '') }
    }).catch(e => { if (current) setLoadError(e.message) })
    return () => { current = false }
  }, [patient, center, version])
  useEffect(() => { setLast(null); setReason(''); identity.current = {payload:'',key:''} }, [patient,center])
  useEffect(() => {
    let current = true
    setFamily(null); setSelected({}); setError('')
    if (!relative) return
    finance<Position>('patient_billing.position',{patient:relative,center}).then(r => {if(current)setFamily(r)})
      .catch(e => { if(current)setError(e.message) })
    return () => { current = false }
  }, [relative, center])
  if (loadError) return <FormError error={loadError}/>
  if (!data || data.patient !== patient) return <p role="status">Caricamento della posizione paziente…</p>
  const sessions = [...data.sessions,...(family?.sessions || [])]
  const requirements = Object.keys(selected)
  const invoiceAction = action !== 'payment'
  const payAction = action !== 'invoice'
  const invalid = requirements.some(name => {
    const row=sessions.find(r => r.appointment===name)
    const value=Number(selected[name])
    return !row || row.draft || row.allocation_pending || (invoiceAction && row.invoice) ||
      (payAction && (!Number.isFinite(value) || value<0 || value>row.remaining))
  })
  const totalPaid = requirements.reduce((total,k)=>total + Math.round(100*Number(selected[k] || 0)),0)/100
  const allowed = canWrite && requirements.length>0 && !invalid && (!payAction || (!!mode && totalPaid>0))
  function key(payload: object) {
    const encoded=JSON.stringify(payload)
    if (identity.current.payload !== encoded) identity.current={payload:encoded,key:requestKey()}
    return identity.current.key
  }
  async function send() {
    if (busy || !reason.trim() || (!reverse && !pending && !allowed)) return
    setBusy(true);setError('')
    try {
      if(pending) {
        const result = await finance<{payment:string}>('patient_billing.post_receipt',
          {patient,center:pending.center,receipt:pending.name,reason},true)
        feedback('Incasso contabilizzato · '+result.payment)
      } else if(reverse) {
        const payload={patient,center:reverse.center,receipt:reverse.name,reason}
        await finance('operational_receipts.reverse',{...payload,request_key:key(payload)},true)
        feedback('Incasso rettificato')
      } else {
        const payload={patient,center,action,appointments:requirements.sort(),mode_of_payment:payAction?mode:null,
          posting_date:date,reason,allocations:payAction?requirements.filter(k=>Number(selected[k])>0)
             .map(k=>({appointment:k,amount:Number(selected[k])})):null}
        const result=await finance<{invoice:string|null;receipts:string[];payments:string[]}>('patient_billing.process',
          {...payload,request_key:key(payload)},true)
        setLast(result);feedback(result.invoice ? 'Fattura di test registrata' : 'Pagamento registrato')
      }
      setReason('');setVersion(v=>v+1);onChange?.()
    } catch(e) {setError((e as Error).message)} finally {setBusy(false)}
  }
  return <section className="panel" aria-label="Incassi e crediti del paziente">
    <h3>Incassi e crediti</h3>
    <p><strong>{data.due_count} sedute da saldare · {money(data.due_total)}</strong></p>
    {!!data.pending_posting_total && <p role="status">Incassi in attesa di contabilizzazione: <strong>{money(data.pending_posting_total)}</strong>. Apri l’incasso nello storico per registrare il movimento contabile.</p>}
    {data.unallocated_count>0 && <p role="status">{data.unallocated_count} sedute con un’attribuzione storica da verificare.</p>}
    {data.customer && <p>Intestatario fiscale: {data.customer}</p>}
    {canWrite && data.related_patients.length>0 && <Field label="Aggiungi sedute dello stesso intestatario"><select value={relative} onChange={e=>setRelative(e.target.value)}>
      <option value="">Solo questo paziente</option>{data.related_patients.map(r=><option key={r.name} value={r.name}>{r.label}</option>)}</select></Field>}
    {family && <p>{data.related_patients.find(r=>r.name===relative)?.label} · {family.due_count} sedute da saldare · {money(family.due_total)}</p>}
    {sessions.length>0 ? <div className="table-scroll"><table><thead><tr>{canWrite&&<th>Seleziona</th>}<th>Seduta</th><th>Tariffa</th><th>Fatturato</th><th>Incassato</th><th>Residuo</th>{canWrite&&<th>Da incassare</th>}</tr></thead>
      <tbody>{sessions.map(r=><tr key={r.appointment}>
        {canWrite&&<td><input aria-label={'Seleziona '+r.appointment} type="checkbox" disabled={busy || !!r.draft || r.allocation_pending}
          checked={r.appointment in selected} onChange={e=>{const next={...selected}; if(e.target.checked)next[r.appointment]=String(r.remaining);else delete next[r.appointment];setSelected(next)}}/></td>}
        <td><strong>{displayDate(r.date)} · {r.service}</strong><br/>{r.practitioner_name} · {r.center}
          {family?.sessions.some(s=>s.appointment===r.appointment) && <small> · {data.related_patients.find(p=>p.name===relative)?.label}</small>}
          {r.invoice && <><br/><a href={'/api/method/centrochange_core.finance.documents.pdf?'+new URLSearchParams({center:r.invoice_center || r.center,doctype:'Sales Invoice',name:r.invoice})} target="_blank" rel="noreferrer">PDF fattura {r.invoice}</a></>}
          {r.draft&&<span> · Bozza {r.draft}</span>}</td><td>{money(r.tariff)}</td><td>{money(r.invoiced)}{r.adjustments!==0&&<small> · Rettifiche {money(r.adjustments)}</small>}</td><td>{money(r.paid)}</td><td>{r.allocation_pending?'Da verificare':money(r.remaining)}</td>
        {canWrite&&<td>{r.appointment in selected&&<input aria-label={'Importo '+r.appointment} type="number" step=".01" min="0" max={r.remaining} value={selected[r.appointment]} onChange={e=>setSelected({...selected,[r.appointment]:e.target.value})}/>}</td>}
      </tr>)}</tbody></table></div> : <p>Nessuna seduta da incassare.</p>}
    <h4>Storico incassi</h4>
    {data.receipts.length===0 && <p>Nessun incasso registrato.</p>}
    {data.receipts.map(r=><details key={r.name}><summary>{displayDate(r.date)} · {paymentMethodLabel(r.mode_of_payment, data.payment_labels)} · {r.amount===null ? 'Importo cumulativo in fattura' : money(r.amount)}{r.posting_pending?' · Da contabilizzare':''}{r.reversed ? ' · Stornato' : r.reversal_of?' · Rettifica':''}</summary>
      <p>{r.reason} · {r.center}{r.payment && ' · '+r.payment}</p><ul>{r.allocations.map(a=><li key={a.appointment}>{displayDate(a.appointment_date)} · {a.service_label} · {money(a.cents/100)}</li>)}</ul>
      {canWrite&&r.posting_pending&&<Button variant="secondary" onClick={()=>{setPending(r);setReverse(null);setReason('')}}>Contabilizza incasso</Button>}
      {canWrite&&!r.native&&!r.reversed&&!r.reversal_of&&<Button variant="secondary" onClick={()=>{setPending(null);setReverse(r);setReason('')}}>Rettifica incasso</Button>}
    </details>)}
    {canWrite && (requirements.length>0 || reverse || pending) && <form onSubmit={e=>{e.preventDefault();void send()}}>
      {pending ? <p>Contabilizzazione dell’incasso del {displayDate(pending.date)} · {money(pending.amount)}</p> : reverse ? <p>Rettifica dell’incasso del {displayDate(reverse.date)} · {money(reverse.amount)}</p> :
      <><Field label="Operazione"><select value={action} onChange={e=>setAction(e.target.value as Action)}>{Object.entries(actions).map(([v,label])=><option key={v} value={v}>{label}</option>)}</select></Field>
        <div className="form-grid"><Field label="Data documento"><DateInput value={date} onChange={setDate} required/></Field>
        {payAction && <Field label="Metodo di pagamento"><select required value={mode} onChange={e=>setMode(e.target.value)}><option value="">Seleziona un metodo</option>{data.methods.map(m=><option key={m} value={m}>{paymentMethodLabel(m, data.payment_labels)}</option>)}</select></Field>}</div>
        <p>{requirements.length} sedute selezionate{payAction&&' · Da incassare '+money(totalPaid)}</p></>}
      <Field label="Causale" required><input required value={reason} maxLength={2000} onChange={e=>setReason(e.target.value)}/></Field>
      <div className="form-actions"><Button type="submit" disabled={busy || !reason.trim() || (!reverse&&!pending&&!allowed)}>{pending?'Conferma contabilizzazione':reverse?'Conferma rettifica':actions[action]}</Button>
        {(reverse||pending)&&<Button type="button" variant="secondary" onClick={()=>{setReverse(null);setPending(null)}}>Annulla</Button>}</div>
    </form>}
    <FormError error={error}/>{last && <p role="status">Registrazione confermata{last.invoice && ' · '+last.invoice}{last.payments.length>0 && ' · '+last.payments.join(', ')}</p>}
  </section>
}


type PaymentSettings = {
  company: string; methods: {name:string; type:string; account:string|null; label:string; custom_label?:string; default_label?:string; needs_label?:boolean}[]
  accounts: {name:string; account_name:string; account_type:string}[]
}
export function PaymentConfiguration({feedback}: {feedback:Feedback; center?:string; boot?:unknown}) {
  const [data,setData]=useState<PaymentSettings|null>(null)
  const [error,setError]=useState('')
  const [method,setMethod]=useState('')
  const [open,setOpen]=useState(false)
  const [newName,setNewName]=useState('')
  const [displayLabel,setDisplayLabel]=useState('')
  const [account,setAccount]=useState('')
  const [reason,setReason]=useState('')
  const [busy,setBusy]=useState(false)
  const [version,setVersion]=useState(0)
  const retry=useRef({key:'',payload:''})
  useEffect(()=>{
    let active=true
    finance<PaymentSettings>('patient_billing.payment_configuration').then(r=>{if(active)setData(r)})
      .catch(e=>{if(active)setError(e.message)})
    return ()=>{active=false}
  },[version])
  async function save() {
    if(!data || busy) return
    const name=method==='__new__'?newName.trim():method
    const original=data.methods.find(m=>m.name===name)
    const payload={name,account,reason,expected_account:original?.account || '',display_label:displayLabel.trim(),expected_label:original?.custom_label || ''}
    const serialized=JSON.stringify(payload)
    if(retry.current.payload!==serialized)retry.current={key:requestKey(),payload:serialized}
    setBusy(true);setError('')
    try {
      await finance('patient_billing.configure_payment_mode',{...payload,request_key:retry.current.key},true)
      feedback('Metodo di pagamento aggiornato.');setOpen(false);setVersion(v=>v+1);setMethod('');setReason('');setAccount('');setNewName('')
    } catch(e) {setError((e as Error).message)} finally {setBusy(false)}
  }
  const selected = data?.methods.find(m=>m.name===method)
  const accounts = (data?.accounts || []).filter(a=>!selected || !['Cash','Bank'].includes(selected.type) || a.account_type===selected.type)
  const openForm = (name:string) => {
    const entry=data?.methods.find(m=>m.name===name)
    setDisplayLabel(entry?.custom_label || '');setMethod(name); setAccount(entry?.account || '');setNewName('');setReason('');setError('');setOpen(true)
  }
  return <section className="panel finance-panel finance-settings"><div className="section-head"><h2>Metodi di pagamento</h2>
    <Button variant="secondary" onClick={()=>openForm('')} disabled={!data}>Configura metodo</Button></div>
    <FormError error={open?'':error}/>{!data && !error && <p role="status">Caricamento metodi…</p>}
    {data && (data.methods.some(m=>m.account) ? <ul className="finance-catalog">{data.methods.filter(m=>m.account).map(m=><li key={m.name}>
      <span>{m.label || paymentMethodLabel(m.name)}{m.needs_label && <small className="finance-line">Nome da distinguere</small>}</span><Button variant="ghost" onClick={()=>openForm(m.name)} aria-label={'Modifica '+m.label}>Modifica</Button></li>)}</ul> : <Empty title="Nessun metodo configurato" detail="Configura un metodo per registrare incassi e pagamenti."/>)}
    {open && data && <Modal title="Configura metodo di pagamento" onClose={()=>setOpen(false)}><form className="stack" onSubmit={e=>{e.preventDefault();void save()}}>
      <Field label="Metodo" required><select required value={method} onChange={e=>openForm(e.target.value)}><option value="">Seleziona metodo</option>{data.methods.map(m=><option key={m.name} value={m.name}>{m.label || paymentMethodLabel(m.name)}{m.needs_label ? ' · '+(data.accounts.find(a=>a.name===m.account)?.account_name || '') : ''}</option>)}<option value="__new__">Altro metodo…</option></select></Field>
      {method==='__new__' && <Field label="Nome del nuovo metodo" required><input required maxLength={100} value={newName} onChange={e=>setNewName(e.target.value)}/></Field>}
      {method && method!=='__new__' && <Field label="Nome mostrato agli operatori"><input maxLength={100} value={displayLabel} placeholder={selected?.default_label || selected?.label} onChange={e=>setDisplayLabel(e.target.value)}/></Field>}
      {selected?.needs_label && <p className="scope-note">Più metodi usano questo nome. Assegna un nome distinto per renderli riconoscibili durante l’incasso.</p>}
      <Field label="Conto di destinazione" required><select required value={account} onChange={e=>setAccount(e.target.value)}><option value="">Seleziona conto</option>{accounts.map(a=><option key={a.name} value={a.name}>{a.account_name==='Cash'?'Cassa':a.account_name==='Bank'?'Banca':a.account_name}</option>)}</select></Field>
      {method && !accounts.length && <p role="status">Manca un conto compatibile. Chiedi alla gestione di configurare il conto di destinazione.</p>}
      <Field label="Motivazione" required><input required maxLength={2000} value={reason} onChange={e=>setReason(e.target.value)}/></Field>
      <FormError error={error}/><Button type="submit" disabled={busy || !account || !method || !reason.trim() || (method==='__new__' && !newName.trim())}>Salva associazione</Button>
    </form></Modal>}
  </section>
}
