
const e=React.createElement;
const MIME_XLSX='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
function buildMonthRows(month,tankningar,tvattar){
  const selectedTank=tankningar.filter(t=>t.datum && t.datum.startsWith(month));
  const selectedTvatt=tvattar.filter(t=>t.datum && t.datum.startsWith(month));
  const rows=[];
  selectedTank.forEach(t=>rows.push({Typ:'Tankning',Datum:t.datum||'',Tid:t.tid||'',Plats:t.plats||'',Liter:t.liter||'', 'Mätarställning':t.matning||'', 'Tvätt':''}));
  selectedTvatt.forEach(v=>rows.push({Typ:'Tvätt',Datum:v.datum||'',Tid:v.tid||'',Plats:'',Liter:'', 'Mätarställning':'', 'Tvätt':'Ja'}));
  return rows;
}
function exportMonthToExcel(month,tankningar,tvattar){
  if(!month){ alert('Välj månad först'); return; }
  const rows=buildMonthRows(month,tankningar,tvattar);
  const ws=XLSX.utils.json_to_sheet(rows);
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'Export');
  XLSX.writeFile(wb,'export_'+month+'.xlsx');
}
async function mailMonthExcel(month,tankningar,tvattar){
  if(!month){ alert('Välj månad först'); return; }
  const rows=buildMonthRows(month,tankningar,tvattar);
  const ws=XLSX.utils.json_to_sheet(rows);
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'Export');
  const u8 = XLSX.write(wb,{bookType:'xlsx',type:'array'});
  const blob = new Blob([u8],{type:MIME_XLSX});
  const file = new File([blob],'export_'+month+'.xlsx',{type:MIME_XLSX});
  if(navigator.canShare && navigator.canShare({files:[file]}) && navigator.share){
    try{ await navigator.share({ title:'Tankning & Tvätt', text:'Export '+month+' – Excel-kopia bifogas.', files:[file] }); return; }
    catch(err){ console.warn('Delning avbröts eller misslyckades:', err); }
  }
  XLSX.writeFile(wb,'export_'+month+'.xlsx');
  alert('Kopian sparades lokalt. Bifoga den manuellt i e‑post om delning inte stöds.');
}
function Label(text){return e('label',{style:{fontSize:'16px',fontWeight:'bold',marginTop:'12px',display:'block'}},text)}
function App(){
  const [tankningar,setTank]=React.useState(JSON.parse(localStorage.getItem('tankningar')||'[]'));
  const [tvattar,setTvatt]=React.useState(JSON.parse(localStorage.getItem('tvattar')||'[]'));
  const [tf,setTF]=React.useState({datum:'',tid:'',plats:'',liter:'',matning:''});
  const [vf,setVF]=React.useState({datum:'',tid:''});
  const [month,setMonth]=React.useState('');
  React.useEffect(()=>localStorage.setItem('tankningar',JSON.stringify(tankningar)),[tankningar]);
  React.useEffect(()=>localStorage.setItem('tvattar',JSON.stringify(tvattar)),[tvattar]);
  function addT(){if(!tf.datum||!tf.liter||!tf.matning)return;setTank([...tankningar,tf]);setTF({datum:'',tid:'',plats:'',liter:'',matning:''});}
  function addV(){if(!vf.datum)return;setTvatt([...tvattar,vf]);setVF({datum:'',tid:''});}
  React.useEffect(()=>{
    if('serviceWorker' in navigator){
      window.addEventListener('load',()=>{ navigator.serviceWorker.register('./service-worker.js').catch(console.warn); });
    }
  },[]);
  return e('div',{style:{padding:'20px',maxWidth:'520px',margin:'auto'}},[
    e('h1',{style:{fontSize:'26px',marginBottom:'20px'}},'Tankning & Tvätt'),
    e('h2',{style:{marginTop:'20px'}},'Tankning'),
    Label('Datum'), e('input',{type:'date',value:tf.datum,onChange:e=>setTF({...tf,datum:e.target.value})}),
    Label('Tid'), e('input',{type:'time',value:tf.tid,onChange:e=>setTF({...tf,tid:e.target.value})}),
    Label('Plats'), e('input',{value:tf.plats,onChange:e=>setTF({...tf,plats:e.target.value})}),
    Label('Antal liter'), e('input',{type:'number',value:tf.liter,onChange:e=>setTF({...tf,liter:e.target.value})}),
    Label('Mätarställning'), e('input',{type:'number',value:tf.matning,onChange:e=>setTF({...tf,matning:e.target.value})}),
    e('button',{onClick:addT,style:{marginTop:'10px',padding:'12px',background:'#2563eb',borderRadius:'8px'}},'Spara tankning'),
    e('h2',{style:{marginTop:'20px'}},'Tvätt'),
    Label('Datum'), e('input',{type:'date',value:vf.datum,onChange:e=>setVF({...vf,datum:e.target.value})}),
    Label('Tid'), e('input',{type:'time',value:vf.tid,onChange:e=>setVF({...vf,tid:e.target.value})}),
    e('button',{onClick:addV,style:{marginTop:'10px',padding:'12px',background:'#16a34a',borderRadius:'8px'}},'Spara tvätt'),
    e('h2',{style:{marginTop:'20px'}},'Exportera / Maila kopia'),
    Label('Välj månad'),
    e('select',{value:month,onChange:e=>setMonth(e.target.value)},[
      e('option',{value:''},'Välj månad...'),
      ...['01','02','03','04','05','06','07','08','09','10','11','12'].map(m=>e('option',{value:'2026-'+m},'2026-'+m))
    ]),
    e('div',{style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'10px',marginTop:'10px'}},[
      e('button',{onClick:()=>exportMonthToExcel(month,tankningar,tvattar),style:{padding:'12px',background:'#3b82f6',borderRadius:'8px'}},'Exportera Excel'),
      e('button',{onClick:()=>mailMonthExcel(month,tankningar,tvattar),style:{padding:'12px',background:'#0ea5e9',borderRadius:'8px'}},'Maila kopia')
    ])
  ]);
}
ReactDOM.render(e(App),document.getElementById('root'));
