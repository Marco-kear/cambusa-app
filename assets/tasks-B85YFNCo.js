import{b4 as g,n as f,j as v,h as $,o as O,b5 as b,V as q,q as S,b6 as R,m as N,aq as C}from"./index-CfGYsRaU.js";const l=t=>C(t);async function j(t,o){const a=`Le immagini allegate sono un documento commerciale italiano (bolla/DDT, fattura o scontrino) ricevuto da un hotel.
Estrai i dati con precisione. Rispondi SOLO con un oggetto JSON con questa forma:
{"tipo":"bolla|fattura|scontrino|altro","fornitore":{"nome":"","partita_iva":""},"supplier_id":null,"numero":"","data":"AAAA-MM-GG","scadenza":"AAAA-MM-GG o null",
 "righe":[{"descrizione":"","codice":"","quantita":0,"unita":"","prezzo_unitario":0,"iva":22,"item_id":null}],
 "imponibile":0,"iva":0,"totale":0,"categoria_costo_id":null,"reparto_id":null,"note":""}
Regole:
- quantità e prezzi come numeri (punto decimale). prezzo_unitario è IVA esclusa; se manca il prezzo metti 0.
- Se una confezione contiene più pezzi e l'articolo a magazzino è a pezzi, converti la quantità in pezzi (vedi "conf." accanto agli articoli: es. "cartone da 500").
- item_id: abbina ogni riga all'articolo di magazzino corrispondente tra quelli elencati (stesso prodotto, anche con nome diverso); null se nessuno corrisponde.
- supplier_id: scegli tra i fornitori elencati se corrisponde, altrimenti null.
- categoria_costo_id e reparto_id: scegli i più adatti tra quelli elencati.
- Se il documento non è leggibile, restituisci righe vuote e spiega in "note".

ARTICOLI A MAGAZZINO (id = nome):
${o.items.filter(i=>i.active).map(i=>`${i.id} = ${i.name}${i.code?` [${i.code}]`:""} (${i.unit}${i.pack_size&&i.pack_size>1?`, conf. ${i.pack_unit||"confezione"} da ${i.pack_size}`:""})`).join(`
`)||"(nessuno)"}

FORNITORI: ${o.suppliers.map(i=>`${i.id} = ${i.name}`).join("; ")||"(nessuno)"}
CATEGORIE DI COSTO: ${o.cost_categories.map(i=>`${i.id} = ${i.name}`).join("; ")}
REPARTI: ${o.departments.map(i=>`${i.id} = ${i.name}`).join("; ")}`,e=await g({input:a,files:t,tier:"default",maxTokens:4e3}),r=new Set(o.items.map(i=>i.id));return e.righe=(e.righe??[]).map(i=>({...i,quantita:Number(i.quantita)||0,prezzo_unitario:Number(i.prezzo_unitario)||0,item_id:i.item_id&&r.has(i.item_id)?i.item_id:L(i.descrizione,o.items)?.id??null})),e.supplier_id&&!o.suppliers.some(i=>i.id===e.supplier_id)&&(e.supplier_id=null),!e.supplier_id&&e.fornitore?.nome&&(e.supplier_id=o.suppliers.find(i=>f(i.name).includes(f(e.fornitore.nome).split(" ")[0]))?.id??null),e.categoria_costo_id&&!o.cost_categories.some(i=>i.id===e.categoria_costo_id)&&(e.categoria_costo_id=null),e.reparto_id&&!o.departments.some(i=>i.id===e.reparto_id)&&(e.reparto_id=null),e}function L(t,o){const c=f(t).split(/[^a-z0-9]+/).filter(r=>r.length>2);let a,e=0;for(const r of o){const i=f(r.name),p=c.filter(n=>i.includes(n)).length/Math.max(2,c.length);p>e&&(e=p,a=r)}return e>=.5?a:void 0}async function k(t,o,c){const a=`Trasforma il comando di un operatore d'albergo in movimenti di magazzino. Rispondi SOLO con JSON:
{"azioni":[{"tipo":"scarico|carico|trasferimento|scarto","item_id":"","quantita":0,"reparto_id":null,"da_ubicazione_id":null,"a_ubicazione_id":null,"camera":null,"nota":""}],"kit":[{"kit_id":"","volte":1}],"dubbi":""}
- Il comando può essere in qualsiasi lingua (italiano, inglese, spagnolo, rumeno, ucraino…): capiscilo comunque; scrivi "dubbi" e "nota" in italiano.
- "camera": numero di camera o intervallo (es. "214" o "201-208") se l'operatore lo dice.
- "scarico" = prelievo/consumo/uso; "carico" = arrivo merce; "scarto" = rotto, scaduto, macchiato; "trasferimento" = spostato tra ubicazioni.
- Usa solo gli id elencati. Se l'operatore cita un kit (es. "rifatte 12 camere"), usa "kit" con il numero di volte.
- Reparto predefinito: ${c.department_id??"nessuno"}; ubicazione predefinita: ${c.location_id??"magazzino principale"}.
- Se qualcosa è ambiguo o non trovi l'articolo, scrivilo in "dubbi" (in italiano, una frase).
COMANDO: """${t}"""
ARTICOLI: ${o.items.filter(i=>i.active).map(i=>`${i.id}=${i.name} (${i.unit})`).join("; ")}
REPARTI: ${o.departments.map(i=>`${i.id}=${i.name}`).join("; ")}
UBICAZIONI: ${o.locations.map(i=>`${i.id}=${i.name}`).join("; ")}
KIT: ${o.kits.filter(i=>i.kind!=="recipe").map(i=>`${i.id}=${i.name}`).join("; ")||"nessuno"}`,e=await g({input:a,tier:"quick",maxTokens:1200}),r=new Set(o.items.map(i=>i.id));return e.azioni=(e.azioni??[]).filter(i=>r.has(i.item_id)&&Number(i.quantita)>0).map(i=>({...i,quantita:Number(i.quantita)})),e.kit=(e.kit??[]).filter(i=>o.kits.some(p=>p.id===i.kit_id)),e}async function D(t,o,c){const a=[0,1].map(n=>$(N(),n)),e=c.operating.filter(n=>a.includes(n.month)||a.includes($(n.month,12))),r=`Sei il responsabile acquisti di un hotel. Rivedi le quantità proposte per il riordino tenendo conto delle informazioni dell'utente.
Rispondi SOLO con un array JSON: [{"item_id":"","qty":0,"motivo":"breve, in italiano"}] con TUTTI gli articoli proposti (anche quelli invariati) più eventuali articoli da aggiungere.
Arrotonda a confezioni sensate. Non ridurre sotto la soglia minima.
INFORMAZIONI DELL'UTENTE: """${o||"nessuna"}"""
STORICO OCCUPAZIONE (stessi mesi): ${e.map(n=>`${n.month}: ${n.rooms_sold} camere vendute`).join("; ")||"n.d."}
PROPOSTE (item_id | nome | unità | giacenza | in arrivo | consumo/giorno | consegna giorni | proposta):
${t.map(n=>`${n.item.id} | ${n.item.name} | ${n.item.unit} | ${l(n.qty)} | ${n.onOrder} | ${l(n.daily)} | ${n.leadTime} | ${n.suggested}`).join(`
`)}
ALTRI ARTICOLI DISPONIBILI: ${c.items.filter(n=>!t.some(_=>_.item.id===n.id)).map(n=>`${n.id}=${n.name}`).join("; ")}`,i=await g({input:r,tier:"default"}),p=new Set(c.items.map(n=>n.id));return(Array.isArray(i)?i:[]).filter(n=>p.has(n.item_id)).map(n=>({...n,qty:Math.max(0,Math.round(Number(n.qty)||0))}))}function w(t,o,c,a,e,r){const i=v(t,o,a,c.inventory),p=v(t,o,$(a,-1),c.inventory),n=v(t,o,$(a,-12),c.inventory),_=O(t,o,a),A=O(t,o,$(a,-1)),T=O(t,o,$(a,-12)),y=b(t.departments),E=b(t.cost_categories),z=(m,u)=>`totale ${l(m.total)} €, consumi magazzino ${l(m.consumption)} €, altre spese ${l(m.expenses)} €, camere vendute ${u.rooms_sold}, ospiti ${u.guests}, ricavi ${l(u.revenue)} €, costo per camera ${u.rooms_sold?l(m.total/u.rooms_sold):"n.d."} €
  per reparto: ${Object.entries(m.byDept).map(([s,d])=>`${y[s]?.name??s} ${l(d)} (budget ${l(S(t,m.month,s))})`).join(", ")}
  per voce: ${Object.entries(m.byCat).map(([s,d])=>`${s==="consumi"?"Consumi magazzino":s==="personale"?"Personale":E[s]?.name??s} ${l(d)}`).join(", ")}`;let I="";if(c.inventory){const m=b(t.items),u=new Map;for(const s of t.movements)(s.type==="out"||s.type==="waste")&&s.created_at.slice(0,7)===a&&o.locIds.has(s.location_id)&&u.set(s.item_id,(u.get(s.item_id)??0)+s.qty*s.unit_cost);I=`
ARTICOLI PIÙ COSTOSI DEL MESE: `+[...u.entries()].sort((s,d)=>d[1]-s[1]).slice(0,10).map(([s,d])=>`${m[s]?.name} ${l(d)} €`).join("; ")}const h=`Scrivi il report mensile dei costi di ${q(a)} per la direzione di un hotel. In italiano, tono professionale e concreto, massimo 350 parole.
Struttura in Markdown con questi titoli "###": Sintesi, Cosa è cambiato, Reparti e budget, Dove intervenire.
Usa i numeri forniti, confronta con il mese precedente e con lo stesso mese dell'anno scorso, evidenzia in grassetto le cifre chiave. In "Dove intervenire" dai 3 azioni pratiche e misurabili.
MESE ANALIZZATO (${a}): ${z(i,_)}
MESE PRECEDENTE: ${z(p,A)}
STESSO MESE ANNO SCORSO: ${z(n,T)}${I}
BUDGET TOTALE DEL MESE: ${l(S(t,a))} €`;return R({input:h,tier:"default",onText:e,signal:r,maxTokens:1800})}async function P(t,o){const c=`Da questo elenco (testo incollato o foto di un foglio/inventario) ricava gli articoli di magazzino di un hotel.
Rispondi SOLO con un array JSON: [{"nome":"","categoria":"Cortesia|Pulizia|Biancheria|Food|Bevande|Manutenzione|Cancelleria|Altro","unita":"pz|kg|lt|conf|rotolo|flacone|bottiglia","prezzo":0,"soglia":0,"ottimale":0,"fornitore":"","codice":"","giacenza":0}]
Se un valore non c'è usa 0 o stringa vuota. Se soglia/ottimale mancano stimali in modo prudente per un hotel di medie dimensioni.
TESTO: """${t.slice(0,2e4)}"""`,a=await g({input:c,files:o,tier:"default",maxTokens:6e3});return(Array.isArray(a)?a:[]).filter(e=>e&&e.nome).slice(0,300)}async function x(t,o){const c=`Abbina ogni riga di fattura di un fornitore d'hotel all'articolo di magazzino corrispondente (stesso prodotto, anche con nome diverso).
Rispondi SOLO con un array JSON di id (o null se nessuno corrisponde), uno per riga, nello stesso ordine. Esempio: ["it-01", null]
RIGHE:
${t.map((r,i)=>`${i+1}. ${r.descrizione}${r.codice?` [${r.codice}]`:""}${r.unita?` (${r.unita})`:""}`).join(`
`)}
ARTICOLI: ${o.items.filter(r=>r.active).map(r=>`${r.id}=${r.name}${r.code?` [${r.code}]`:""}`).join("; ")}`,a=await g({input:c,tier:"quick",maxTokens:1500}),e=new Set(o.items.map(r=>r.id));return t.map((r,i)=>Array.isArray(a)&&a[i]&&e.has(String(a[i]))?String(a[i]):null)}export{x as a,L as g,P as i,w as m,k as p,D as r,j as s};
