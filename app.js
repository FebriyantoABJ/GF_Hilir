const sampleData = [
  {Project:'GF Jakarta Barat 01',Kategori:'Pipa Distribusi',Status:'ONGOING CONST',TOK:'≤TOK',VolumeRencana:4200,VolumeAktual:2550,MC0:2100,RAB:18500,RNA:9100,VOWD:7300,TanggalData:'2026-06-30',DPPP:'≤TOK'},
  {Project:'GF Jakarta Timur 02',Kategori:'Reservoir',Status:'PREPARATION',TOK:'≤90d',VolumeRencana:1800,VolumeAktual:0,MC0:0,RAB:22100,RNA:0,VOWD:0,TanggalData:'2026-06-30',DPPP:'≤90d'},
  {Project:'GF Jakarta Selatan 03',Kategori:'Pipa Transmisi',Status:'FINISHED CONST',TOK:'≤TOK',VolumeRencana:7800,VolumeAktual:7800,MC0:7600,RAB:40400,RNA:39200,VOWD:38200,TanggalData:'2026-06-30',DPPP:'≤TOK'},
  {Project:'GF Jakarta Utara 04',Kategori:'DMA',Status:'MC-0 STATUS',TOK:'>90d',VolumeRencana:3200,VolumeAktual:0,MC0:3200,RAB:12750,RNA:0,VOWD:0,TanggalData:'2026-06-30',DPPP:'>90d'},
  {Project:'GF Kepulauan Seribu 05',Kategori:'SPAM',Status:'BATAL / CANCEL',TOK:'>90d',VolumeRencana:1500,VolumeAktual:0,MC0:0,RAB:8900,RNA:0,VOWD:0,TanggalData:'2026-06-30',DPPP:'>90d'},
  {Project:'GF Jakarta Pusat 06',Kategori:'Pipa Distribusi',Status:'MC-100 STATUS',TOK:'≤TOK',VolumeRencana:5100,VolumeAktual:5060,MC0:5000,RAB:26700,RNA:25100,VOWD:24800,TanggalData:'2026-06-30',DPPP:'≤TOK'},
  {Project:'GF Jakarta Barat 07',Kategori:'Reservoir',Status:'ONGOING CONST',TOK:'≤90d',VolumeRencana:2700,VolumeAktual:1130,MC0:900,RAB:31800,RNA:13200,VOWD:11900,TanggalData:'2026-05-31',DPPP:'≤90d'},
  {Project:'GF Jakarta Timur 08',Kategori:'DMA',Status:'ONGOING CONST',TOK:'≤TOK',VolumeRencana:6900,VolumeAktual:3990,MC0:3600,RAB:15400,RNA:8200,VOWD:7700,TanggalData:'2026-05-31',DPPP:'≤TOK'}
];

let allData = [...sampleData];
let filteredData = [...sampleData];
let statusChart, categoryChart;

const el = id => document.getElementById(id);
const formatNumber = n => new Intl.NumberFormat('id-ID',{maximumFractionDigits:0}).format(Number(n)||0);
const formatRp = n => `Rp ${formatNumber(n)} Juta`;
const normalize = s => String(s ?? '').trim();
const sum = (rows,key) => rows.reduce((a,r)=>a+(Number(r[key])||0),0);

function init(){
  populateFilters(); bindEvents(); applyFilters();
}

function unique(key){return [...new Set(allData.map(r=>normalize(r[key])).filter(Boolean))].sort();}
function setOptions(id, values, placeholder){
  const node=el(id); const current=node.value;
  node.innerHTML=`<option value="">${placeholder}</option>`+values.map(v=>`<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
  if(values.includes(current)) node.value=current;
}
function populateFilters(){
  setOptions('projectFilter',unique('Project'),'-- Semua Proyek --');
  setOptions('categoryFilter',unique('Kategori'),'-- Semua Kategori --');
  setOptions('tokFilter',unique('TOK'),'-- Semua Jadwal TOK --');
  setOptions('statusDate',unique('TanggalData').sort().reverse(),'-- Semua Tanggal --');
  const latest=unique('TanggalData').sort().reverse()[0]; if(latest) el('statusDate').value=latest;
}
function bindEvents(){
  ['statusDate','projectFilter','categoryFilter','tokFilter','hideCancelled'].forEach(id=>el(id).addEventListener('change',applyFilters));
  el('searchInput').addEventListener('input',applyFilters);
  el('fileInput').addEventListener('change',handleFile);
  el('resetBtn').addEventListener('click',()=>{el('searchInput').value='';el('projectFilter').value='';el('categoryFilter').value='';el('tokFilter').value='';el('hideCancelled').checked=false;const latest=unique('TanggalData').sort().reverse()[0];el('statusDate').value=latest||'';applyFilters();});
}
function applyFilters(){
  const q=el('searchInput').value.toLowerCase();
  filteredData=allData.filter(r=>{
    const matchesSearch=!q||Object.values(r).some(v=>String(v).toLowerCase().includes(q));
    return matchesSearch && (!el('statusDate').value||r.TanggalData===el('statusDate').value) && (!el('projectFilter').value||r.Project===el('projectFilter').value) && (!el('categoryFilter').value||r.Kategori===el('categoryFilter').value) && (!el('tokFilter').value||r.TOK===el('tokFilter').value) && (!el('hideCancelled').checked||r.Status!=='BATAL / CANCEL');
  });
  render();
}
function render(){renderKpis();renderTable();renderCharts();el('recordCount').textContent=`Showing: ${filteredData.length} / ${allData.length} Records`;}
function renderKpis(){
  const planned=sum(filteredData,'VolumeRencana'), actual=sum(filteredData,'VolumeAktual'), mc0=sum(filteredData,'MC0'), rab=sum(filteredData,'RAB'), rna=sum(filteredData,'RNA'), vowd=sum(filteredData,'VOWD');
  el('plannedVolume').textContent=formatNumber(planned); el('actualVolume').textContent=formatNumber(actual); el('mc0Volume').textContent=`${formatNumber(mc0)} m`;
  el('progressFromMc0').textContent=mc0?`${((actual-mc0)/mc0*100).toFixed(1)}%`:'0%'; el('totalRab').textContent=formatRp(rab); el('rnaValue').textContent=formatRp(rna); el('vowdValue').textContent=formatRp(vowd); el('rnaPercent').textContent=rab?`${(rna/rab*100).toFixed(1)}%`:'0%';
  const countStatus=s=>filteredData.filter(r=>r.Status===s).length;
  el('totalProjects').textContent=filteredData.length; el('cancelledProjects').textContent=countStatus('BATAL / CANCEL'); el('preparationProjects').textContent=countStatus('PREPARATION'); el('mc0Projects').textContent=countStatus('MC-0 STATUS'); el('ongoingProjects').textContent=countStatus('ONGOING CONST'); el('finishedProjects').textContent=countStatus('FINISHED CONST'); el('mc100Projects').textContent=countStatus('MC-100 STATUS');
  el('dpppProjects').textContent=filteredData.filter(r=>r.DPPP).length; el('dpppOnTime').firstChild.nodeValue=filteredData.filter(r=>r.DPPP==='≤TOK').length; el('dppp90').firstChild.nodeValue=filteredData.filter(r=>r.DPPP==='≤90d').length; el('dpppOver90').firstChild.nodeValue=filteredData.filter(r=>r.DPPP==='>90d').length;
}
function renderTable(){
  el('portfolioBody').innerHTML=filteredData.map(r=>`<tr><td>${escapeHtml(r.Project)}</td><td>${escapeHtml(r.Kategori)}</td><td><span class="status-badge">${escapeHtml(r.Status)}</span></td><td>${escapeHtml(r.TOK)}</td><td>${formatNumber(r.VolumeRencana)}</td><td>${formatNumber(r.VolumeAktual)}</td><td>${formatNumber(r.RAB)}</td><td>${formatNumber(r.RNA)}</td><td>${escapeHtml(r.TanggalData)}</td></tr>`).join('')||'<tr><td colspan="9">Tidak ada data yang sesuai dengan filter.</td></tr>';
}
function renderCharts(){
  const statuses=['PREPARATION','MC-0 STATUS','ONGOING CONST','FINISHED CONST','MC-100 STATUS','BATAL / CANCEL'];
  const statusValues=statuses.map(s=>filteredData.filter(r=>r.Status===s).length);
  const catMap={}; filteredData.forEach(r=>catMap[r.Kategori]=(catMap[r.Kategori]||0)+(Number(r.RAB)||0));
  const common={responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#d9e0eb'}}},scales:{x:{ticks:{color:'#9fa9ba'},grid:{color:'#223149'}},y:{ticks:{color:'#9fa9ba'},grid:{color:'#223149'}}}};
  if(statusChart)statusChart.destroy(); if(categoryChart)categoryChart.destroy();
  statusChart=new Chart(el('statusChart'),{type:'doughnut',data:{labels:statuses,datasets:[{data:statusValues,borderWidth:0}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'right',labels:{color:'#d9e0eb',boxWidth:12}}}}});
  categoryChart=new Chart(el('categoryChart'),{type:'bar',data:{labels:Object.keys(catMap),datasets:[{label:'RAB (Juta)',data:Object.values(catMap),borderWidth:1}]},options:common});
}
async function handleFile(e){
  const file=e.target.files[0]; if(!file)return;
  try{
    const buffer=await file.arrayBuffer(); const wb=XLSX.read(buffer,{type:'array'}); const ws=wb.Sheets[wb.SheetNames[0]]; const raw=XLSX.utils.sheet_to_json(ws,{defval:''});
    const mapped=raw.map(mapRow).filter(r=>r.Project);
    if(!mapped.length)throw new Error('Kolom Project/Nama Proyek tidak ditemukan.');
    allData=mapped; populateFilters(); applyFilters(); showToast(`${mapped.length} data berhasil dimuat dari ${file.name}`);
  }catch(err){showToast(`Gagal membaca file: ${err.message}`);}
}
function mapRow(r){
  const find=(...names)=>{for(const n of names){const key=Object.keys(r).find(k=>k.toLowerCase().replace(/[^a-z0-9]/g,'')===n.toLowerCase().replace(/[^a-z0-9]/g,''));if(key)return r[key];}return '';};
  return {Project:normalize(find('Project','Nama Proyek','Proyek')),Kategori:normalize(find('Kategori','Category')),Status:normalize(find('Status','Status Proyek')).toUpperCase(),TOK:normalize(find('TOK','Jadwal TOK')),VolumeRencana:Number(find('VolumeRencana','Volume Rencana'))||0,VolumeAktual:Number(find('VolumeAktual','Volume Aktual'))||0,MC0:Number(find('MC0','Volume MC-0'))||0,RAB:Number(find('RAB','Nilai RAB','Total Nilai RAB'))||0,RNA:Number(find('RNA','Nilai RNA'))||0,VOWD:Number(find('VOWD','Nilai VOWD'))||0,TanggalData:excelDate(find('TanggalData','Tanggal Data','Data Status Date')),DPPP:normalize(find('DPPP','DPPP Submission'))};
}
function excelDate(v){if(!v)return '';if(typeof v==='number'){const d=XLSX.SSF.parse_date_code(v);return `${d.y}-${String(d.m).padStart(2,'0')}-${String(d.d).padStart(2,'0')}`;}const d=new Date(v);return isNaN(d)?String(v):d.toISOString().slice(0,10);}
function escapeHtml(s){return String(s??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));}
function showToast(msg){const t=el('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3500);}
init();
