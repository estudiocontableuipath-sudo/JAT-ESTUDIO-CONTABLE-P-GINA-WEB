const money=n=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:2}).format(Number(n)||0);
const pct=n=>`${(Number(n)||0).toFixed(2)}%`;
const num=id=>Number(document.getElementById(id)?.value)||0;
const val=id=>document.getElementById(id)?.value||'';
const set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v};
function downloadCSV(name,rows){const csv=rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(';')).join('\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();URL.revokeObjectURL(a.href)}
async function downloadXLSX(name,sheets){
  if(!window.ExcelJS)return alert('No se pudo cargar el módulo de Excel. Revisá tu conexión e intentá nuevamente.');
  try{
    const wb=new ExcelJS.Workbook();wb.creator='JAT Estudio Contable';wb.subject='Recursos gratuitos';
    for(const [sheetName,rows] of Object.entries(sheets)){
      const ws=wb.addWorksheet(sheetName.slice(0,31),{views:[{state:'frozen',ySplit:3}]});
      ws.columns=Array.from({length:Math.max(2,...rows.map(r=>r.length))},(_,i)=>({width:i===0?39:Math.min(34,Math.max(16,...rows.map(r=>String(r[i]??'').length+3)))}));
      rows.forEach((values,index)=>{
        const row=ws.addRow(values);row.height=index===0?42:index===1?26:23;
        row.eachCell({includeEmpty:true},cell=>{cell.font={name:'Aptos',size:index===0?17:11,bold:index===0||index===12,color:{argb:index===0?'FFD6AF63':'FF233125'}};cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:index===0?'FF151A16':index%2?'FFF7F4EC':'FFFFFFFF'}};cell.alignment={vertical:'middle',wrapText:true};cell.border={bottom:{style:'hair',color:{argb:'FFE4DCC8'}}};});
        if(index===0)ws.mergeCells(1,1,1,Math.max(2,values.length));
        values.forEach((value,i)=>{if(typeof value!=='number')return;const label=String(values[0]||'').toLowerCase();row.getCell(i+1).numFmt=i===0||i===1&&/^(cuotas|cantidad de cuotas)/.test(label)?'0':i===3||(i===1&&(label.includes('tasa')||label.includes('margen')||label.includes('recargo')))?'0.00%':'"$" #,##0.00;[Red]("$" #,##0.00)';});
      });
      ws.pageSetup={paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0};
      ws.headerFooter.oddFooter='JAT Estudio Contable | jatestudio.com | &P / &N';
      if(window.JAT_PDF_LOGO){const img=wb.addImage({base64:window.JAT_PDF_LOGO,extension:'png'});ws.addImage(img,{tl:{col:Math.max(2,ws.columnCount-2),row:1},ext:{width:100,height:43}});}
    }
    const data=await wb.xlsx.writeBuffer(),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }catch(e){alert('No se pudo generar el Excel. '+(e.message||''));}
}
async function exportPDF(reportId,name){const node=document.getElementById(reportId);if(!node||node.classList.contains('hidden'))return alert('Primero realizá el cálculo.');if(!window.jspdf||!window.html2canvas)return window.print();const {jsPDF}=window.jspdf;const canvas=await html2canvas(node,{scale:2,backgroundColor:'#ffffff',useCORS:true});const img=canvas.toDataURL('image/jpeg',.94);const pdf=new jsPDF('p','mm','a4');const w=190,h=canvas.height*w/canvas.width,pageH=277;let offset=0;pdf.addImage(img,'JPEG',10,10,w,h);offset+=pageH;while(h-offset>0){pdf.addPage();pdf.addImage(img,'JPEG',10,10-offset,w,h);offset+=pageH}pdf.save(name)}
function monthDate(base,offset,day){const d=new Date(base+'T12:00:00');d.setMonth(d.getMonth()+offset);d.setDate(day);return d.toLocaleDateString('es-AR')}
function annuity(capital,monthlyRate,n){if(!n)return 0;if(!monthlyRate)return capital/n;const i=monthlyRate/100;return capital*i*Math.pow(1+i,n)/(Math.pow(1+i,n)-1)}
document.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('[data-year]').forEach(e=>e.textContent=new Date().getFullYear())});
document.addEventListener('DOMContentLoaded',()=>{
 document.querySelectorAll('.nav a').forEach(a=>{if(a.href===location.href)a.setAttribute('aria-current','page')});
 const form=document.querySelector('form');if(!form)return;
 const panel=document.querySelector('.result-panel');
 // Evita saltos de pantalla durante la actualización automática.
 if(form.id!=='arcaForm'&&panel)panel.scrollIntoView=()=>{};
 const feedback=document.createElement('div');feedback.className='feedback hidden';feedback.setAttribute('role','alert');form.prepend(feedback);
 window.alert=message=>{feedback.textContent=message;feedback.classList.remove('hidden')};
 const toolbar=document.createElement('div');toolbar.className='form-toolbar';toolbar.innerHTML='<button class="btn" type="button" data-action="example">Cargar ejemplo</button><button class="btn" type="button" data-action="clear">Empezar de cero</button>';feedback.after(toolbar);
 const defaults=new Map([...form.elements].filter(e=>e.id).map(e=>[e.id,e.value]));
 form.querySelectorAll('input,select').forEach(el=>{const label=el.closest('.field')?.querySelector('label');if(label)label.htmlFor=el.id;if(el.type==='number'){el.required=true;el.step=el.id==='installments'?'1':'any';el.inputMode='decimal'}if(el.type==='date')el.required=true});
 const step=form.querySelector('.step');if(step?.textContent==='Paso 1 de 3')step.textContent='Tu situación y tu deuda';
 let timer;const isArca=form.id==='arcaForm';
 function invalidate(){panel?.classList.add('stale');panel?.querySelectorAll('.actions button').forEach(b=>b.disabled=true)}
 function calculate(){feedback.classList.add('hidden');if(!form.checkValidity()){invalidate();return}form.requestSubmit()}
 form.addEventListener('submit',e=>{feedback.classList.add('hidden');panel?.classList.remove('stale');panel?.querySelectorAll('.actions button').forEach(b=>b.disabled=false);if(!form.checkValidity()){e.preventDefault();e.stopImmediatePropagation();invalidate()}},true);
 form.addEventListener('input',()=>{invalidate();clearTimeout(timer);if(!isArca)timer=setTimeout(calculate,650)});
 toolbar.querySelector('[data-action=example]').onclick=()=>{defaults.forEach((v,id)=>{const e=document.getElementById(id);if(e&&e.type!=='radio')e.value=v});calculate()};
 toolbar.querySelector('[data-action=clear]').onclick=()=>{form.querySelectorAll('input[type=number]').forEach(e=>e.value='');feedback.classList.add('hidden');invalidate();form.querySelector('input[type=number]')?.focus()};
 form.addEventListener('reset',()=>{clearTimeout(timer);invalidate();feedback.classList.add('hidden')});
 const hint=document.createElement('p');hint.className='hint';hint.textContent=isArca?'Modificá los datos y presioná «Ver mi simulación» para actualizar.':'Al modificar un importe, el resultado se actualiza automáticamente.';toolbar.after(hint);
 document.querySelectorAll('.result-panel').forEach(p=>p.setAttribute('aria-label','Resultados del cálculo'));
});
