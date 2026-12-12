import { useEffect, useState } from 'react'
import { type Boot, type FinanceBoot, type Row, finance, money, displayDate, romeToday } from './api'
import { Button, DataTable, DateInput, Empty, Field, FormError, Heading, Metric, SearchableSelect, type Feedback } from './ui'
import { PatientBilling, PaymentConfiguration } from './patient_billing'
import { CompensationPanel } from './compensation'
import { SupplierIntake, ExpenseConfiguration } from './supplier_intake'
import { FinanceActions } from './finance_actions'
import { FinanceQueue } from './finance_queue'
import { InvoiceSettings } from './invoice_settings'
import { demoText } from './demo_labels'

const tabs = ['Panoramica economica', 'Incassi e crediti', 'Fatture emesse', 'Compensi professionisti', 'Fatture ricevute', 'Fornitori', 'Report economici', 'Configurazione'] as const
type Tab = typeof tabs[number]
type Props = { boot: FinanceBoot; operations: Boot | null; center: string; feedback: Feedback }
const failure = (cause: unknown) => cause instanceof Error ? cause.message : 'Caricamento non riuscito.'
const sourceTypes: Record<string,string> = {'Sales Invoice':'Fattura emessa','CC Economic Source Link':'Riga di prestazione','Purchase Invoice':'Fattura ricevuta','Payment Entry':'Movimento di pagamento','Patient Appointment':'Seduta','CC Operational Receipt':'Incasso seduta','CC Compensation Statement':'Prospetto compensi'}
const moneyCell = (value: unknown) => value === null || value === undefined ? 'Da determinare' : money(value)
const kpis: [string, string][] = [
  ['revenue', 'Fatturato netto'], ['collected','Incassi effettivi'], ['operating_due','Sedute da incassare, non fatturate'],
  ['receivables','Crediti da fatture'], ['theoretical','Compensi maturati'], ['authorized','Compensi autorizzati'],
  ['professional_paid','Compensi pagati'], ['purchase','Fatture passive nette'], ['overhead','Costi generali'],
  ['supplier_due','Debiti verso fornitori'], ['supplier_paid','Pagamenti ai fornitori'], ['margin','Margine gestionale'],
]
type Overview = { totals: Row; months: Row[]; venues: Row[]; documents: Row[]; limitations: string[] }

function EconomicOverview({center, boot, detailed}: {center: string; boot: FinanceBoot; detailed: boolean}) {
  const today = romeToday()
  const [start, setStart] = useState(today.slice(0,7) + '-01')
  const [end, setEnd] = useState(today)
  const [venue, setVenue] = useState(center)
  const [practitioner, setPractitioner] = useState('')
  const [category, setCategory] = useState('')
  const [data, setData] = useState<Overview | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let live = true
    setError(''); setData(null)
    finance<Overview>('economics.dashboard',{center:venue,start,end,practitioner,category})
      .then(result => { if (live) setData(result) })
      .catch(cause => { if (live) setError(failure(cause)) })
    return () => { live = false }
  }, [venue,start,end,practitioner,category])
  const columns = [{key:'revenue',label:'Fatturato netto',render:moneyCell},{key:'collected',label:'Incassi',render:moneyCell},{key:'overhead',label:'Costi generali',render:moneyCell},{key:'theoretical',label:'Compensi maturati',render:moneyCell},{key:'margin',label:'Margine',render:moneyCell}]
  return <section className="panel finance-panel"><div className="panel-toolbar"><h2>{detailed ? 'Report economici' : 'Panoramica economica'}</h2><Button variant="secondary" onClick={()=>{setStart(today.slice(0,4)+'-01-01');setEnd(today)}}>Da inizio anno</Button></div>
    <div className="form-grid inset"><Field label="Dal"><DateInput value={start} onChange={setStart} /></Field><Field label="Al"><DateInput value={end} onChange={setEnd} /></Field>
      <Field label="Sede"><select value={venue} onChange={e=>setVenue(e.target.value)}><option value="*">Tutte le sedi autorizzate</option>{boot.centers.map(c=><option key={c.name} value={c.name}>{demoText(c.branch || c.name)}</option>)}</select></Field>
      <Field label="Professionista"><select value={practitioner} onChange={e=>setPractitioner(e.target.value)}><option value="">Tutti</option>{boot.practitioners.map(p=><option key={p.name} value={p.name}>{demoText(p.practitioner_name)}</option>)}</select></Field>
      <Field label="Categoria di spesa"><select value={category} onChange={e=>setCategory(e.target.value)}><option value="">Tutte</option>{boot.accounts.filter(a=>a.root_type==='Expense' && !a.is_group && !a.disabled).map(a=><option key={String(a.name)}>{String(a.name)}</option>)}</select></Field>
    </div><FormError error={error}/>{!data && !error && <p role="status">Caricamento valori economici…</p>}{data && <>
    <div className="metrics-grid inset">{kpis.map(([key,label])=><Metric key={key} label={label} value={moneyCell(data.totals[key])}/>)}</div>
    {data.limitations.map(message=><p className="scope-note" key={message}>{message}</p>)}
    <h3>Confronto sedi</h3><DataTable rows={data.venues} columns={[{key:'label',label:'Sede'},...columns]}/>
    <h3>Andamento mensile</h3><DataTable rows={data.months} columns={[{key:'label',label:'Mese'},...columns]}/>
    {detailed && <><h3>Documenti sorgente</h3><DataTable rows={data.documents} columns={[{key:'date',label:'Data',render:displayDate},{key:'type',label:'Tipo',render:v=>sourceTypes[String(v)] || String(v)},{key:'name',label:'Documento'},{key:'label',label:'Sede'},{key:'amount',label:'Importo',render:moneyCell},{key:'measure',label:'Voce',render:v=>kpis.find(([key])=>key===v)?.[1] || 'Da determinare'}]}/></>}
  </>}</section>
}

function PatientDesk({center,boot,operations,feedback}: Props) {
  const [patient,setPatient]=useState('')
  const [query,setQuery]=useState('')
  const [options,setOptions]=useState<Boot['patients']>(operations?.patients || [])
  const [error,setError]=useState('')
  useEffect(()=>{
    let live=true
    const timer=setTimeout(()=>finance<{patients:Boot['patients']}>('patient_reporting.payment_patients',{center,query})
      .then(value=>{if(live){setOptions(value.patients);setError('')}})
      .catch(cause=>{if(live)setError(failure(cause))}),180)
    return ()=>{live=false;clearTimeout(timer)}
  },[center,query])
  return <section className="panel finance-panel"><h2>Incassi e crediti</h2><SearchableSelect label="Paziente" value={patient} onChange={setPatient} onQueryChange={setQuery} options={options.map(p=>({value:p.name,label:demoText(p.patient_name)}))}/><FormError error={error}/>{patient && <PatientBilling key={patient} patient={patient} center={center} canWrite={boot.can_write} feedback={feedback}/>}</section>
}

function IssuedInvoices({boot,center,feedback}: Omit<Props,'operations'>) {
  const [term,setTerm]=useState(''), [rows,setRows]=useState<Row[]>([]), [selected,setSelected]=useState<Row|null>(null)
  const [error,setError]=useState(''),[revision,setRevision]=useState(0),[page,setPage]=useState(0),[more,setMore]=useState(false)
  useEffect(()=>{
    let live=true
    const timer=setTimeout(()=>finance<{rows:Row[];has_more:boolean}>('reporting.records',{center,doctype:'Sales Invoice',search:term,limit:40,offset:page*40})
      .then(d=>{if(live){setRows(d.rows);setMore(d.has_more);setError('')}}).catch(e=>{if(live){setError(failure(e));setRows([]);setMore(false)}}),120)
    return ()=>{live=false;clearTimeout(timer)}
  },[center,term,revision,page])
  const pdf=selected ? '/api/method/centrochange_core.finance.documents.pdf?' + new URLSearchParams({center,doctype:'Sales Invoice',name:String(selected.name)}) : ''
  return <section className="panel finance-panel"><div className="panel-toolbar"><h2>Fatture emesse</h2><Field label="Cerca fattura o intestatario"><input value={term} onChange={e=>{setTerm(e.target.value);setPage(0);setSelected(null)}}/></Field></div><FormError error={error}/>
    <DataTable rows={rows} onRow={setSelected} columns={[{key:'name',label:'Numero'},{key:'posting_date',label:'Data',render:displayDate},{key:'party_label',label:'Intestatario',render:(_,r)=>demoText(r.party_label||r.customer_name||r.customer)},{key:'grand_total',label:'Totale',render:moneyCell},{key:'outstanding_amount',label:'Residuo',render:moneyCell}]}/>
    {(page>0||more) && <div className="button-group"><Button variant="secondary" disabled={!page} onClick={()=>setPage(page-1)}>Precedente</Button><Button variant="secondary" disabled={!more} onClick={()=>setPage(page+1)}>Successiva</Button></div>}
    {selected && <section className="detail-section" key={String(selected.name)}><h3>{String(selected.name)}</h3>{Number(selected.docstatus)===1 && <a className="button secondary" href={pdf} target="_blank" rel="noreferrer">PDF e stampa di prova</a>}<FinanceActions row={selected} center={center} canWrite={boot.can_write} feedback={feedback} onChange={()=>{setSelected(null);setRevision(revision+1)}}/></section>}</section>
}

export function FinanceView(props: Props) {
  const {boot,center,feedback}=props
  const allowedTabs = boot.can_write ? tabs : tabs.filter(t=>['Fatture emesse','Fatture ricevute','Fornitori'].includes(t))
  const [tab,setTab]=useState<Tab>(allowedTabs[0])
  const [supplier,setSupplier]=useState('')
  const [professional,setProfessional]=useState('')
  return <><Heading title="Finanza" subtitle="Contabilità e amministrazione del centro"/><div className="finance-status"><span>Ambiente di test · Documenti di prova</span></div>
    <nav className="tab-nav" role="tablist" aria-label="Aree finanza">{allowedTabs.map(t=><button type="button" role="tab" aria-selected={tab===t} key={t} onClick={()=>setTab(t)}>{t}</button>)}</nav>
    {(tab==='Panoramica economica'||tab==='Report economici') && <EconomicOverview center={center} boot={boot} detailed={tab==='Report economici'}/>}
    {tab==='Report economici' && <FinanceQueue center={center} boot={boot} feedback={feedback}/>}
    {tab==='Incassi e crediti' && <PatientDesk {...props}/>}
    {tab==='Fatture emesse' && <IssuedInvoices {...props}/>}
    {tab==='Fatture ricevute' && <SupplierIntake center={center} boot={boot} feedback={feedback}/>}
    {tab==='Compensi professionisti' && <section className="panel finance-panel"><h2>Compensi professionisti</h2><SearchableSelect label="Professionista" value={professional} onChange={setProfessional} options={boot.practitioners.map(p=>({value:p.name,label:demoText(p.practitioner_name)}))}/>{professional && <CompensationPanel key={professional} center={center} practitioner={professional} boot={boot} feedback={feedback}/>}</section>}
    {tab==='Fornitori' && <section className="panel finance-panel"><h2>Fornitori</h2><Field label="Cerca un fornitore"><input value={supplier} onChange={e=>setSupplier(e.target.value)}/></Field><DataTable rows={boot.suppliers.filter(r=>String(r.supplier_name||r.name).toLowerCase().includes(supplier.toLowerCase()))} columns={[{key:'supplier_name',label:'Fornitore'},{key:'tax_id',label:'Identificativo fiscale'}]}/></section>}
    {tab==='Configurazione' && <>{boot.is_manager && <PaymentConfiguration feedback={feedback}/>}<ExpenseConfiguration center={center} boot={boot} feedback={feedback}/><InvoiceSettings center={center} canWrite={boot.is_manager} feedback={feedback}/></>}
  </>
}
