/* Simuladores orientativos. La tasa es editable y no bloquea otros meses. */
(() => {
  const $=id=>document.getElementById(id), money=n=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS'}).format(n);
  const parseAmount=value=>{let s=String(value??'').trim().replace(/[$\s]/g,'');if(!s)return 0;if(s.includes(',')&&s.includes('.'))s=s.lastIndexOf(',')>s.lastIndexOf('.')?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');else if(s.includes(','))s=s.replace(',','.');else if(/^[-+]?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return Number(s)};
  window.JATParseAmount=parseAmount;
  const n=id=>$(id)?.validity?.badInput?NaN:$(id)?.type==='number'?Number($(id).value||0):parseAmount($(id)?.value), v=id=>$(id)?.value||'', put=(id,s)=>{if($(id))$(id).textContent=s};
  const src={
    especial:'https://www.arca.gob.ar/misfacilidades/planes-vigentes-adheribles/plan-mipymes-pequenos-contribuyentes-y-entidades/caracteristicas-del-plan.asp',
    permanente:'https://arca.gob.ar/misfacilidades/tasas/2026/diciembre/plan-de-pagos-5321.pdf',
    excluido:'https://arca.gob.ar/misfacilidades/tasas/2026/diciembre/plan-permanente-para-monotributo.pdf'
  };
  const arNow=()=>{const d=window.__JAT_TEST_NOW__?new Date(window.__JAT_TEST_NOW__+'T12:00:00Z'):new Date();const p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Buenos_Aires',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-')};
  const arDisplay=()=>arNow().split('-').reverse().join('/');
  const annuity=(p,i,k)=>i?p*i/(-Math.expm1(-k*Math.log1p(i))):p/k;
  const amountIds=new Set(['debt','sales','otherIncome','materials','variableFees','salesTaxes','rent','payroll','services','otherFixed','baseCost']);
  const field=(id,label,type='number',extra='')=>{const amount=amountIds.has(id);return `<div class="field"><label for="${id}">${label}</label><input id="${id}" type="${amount?'text':type}" ${amount?'inputmode="decimal" autocomplete="off"':type==='number'?`${extra.includes('step=')?'':'step="any"'} ${extra.includes('min=')?'':'min="0"'} inputmode="decimal"`:''} ${extra}></div>`};
  const select=(id,label,opts)=>`<div class="field"><label for="${id}">${label}</label><select id="${id}">${opts.map(([a,b])=>`<option value="${a}">${b}</option>`).join('')}</select></div>`;
  const buttonBar='<div class="form-toolbar"><button type="button" class="btn" id="example">Cargar ejemplo</button><button type="button" class="btn" id="clear">Empezar de cero</button></div>';
  const actions=label=>`<div class="actions"><button class="btn primary" type="submit">${label}</button><button class="btn" type="reset">Limpiar</button></div>`;
  function boot(){
    const original=document.querySelector('form');if(!original)return;
    const form=original.cloneNode(false);form.noValidate=true;original.replaceWith(form);
    if(form.id==='arcaForm')arca(form);
    if(form.id==='profitForm')profit(form);
    if(form.id==='priceForm')price(form);
    const error=document.createElement('div');error.className='notice';error.id='formError';error.setAttribute('role','alert');error.setAttribute('aria-live','polite');error.style.display='none';form.prepend(error);
    window.alert=message=>{error.textContent=String(message);error.style.display='block';error.scrollIntoView({behavior:'smooth',block:'nearest'});};
    form.addEventListener('submit',()=>error.style.display='none',{capture:true});
    for(const id of ['example','clear'])$(id)?.addEventListener('click',()=>error.style.display='none');
    form.addEventListener('input',()=>error.style.display='none');form.addEventListener('change',()=>error.style.display='none');
    document.querySelectorAll('.footer').forEach(x=>x.insertAdjacentHTML('beforeend','<p>Atención virtual, reuniones con cita previa en San Martín, Mendoza, y visitas a empresas de la zona.</p>'));
  }
  function arca(form){
    const taxOpts=[['general','Deuda impositiva o seguridad social'],['annual','Ganancias o Bienes Personales anuales'],['mono','Monotributo o Autónomos'],['withhold','Retenciones o percepciones impositivas'],['other','Otra obligación: verificar en ARCA']];
    form.innerHTML=`<div class="section-title"><div><div class="step">Tu situación y tu deuda</div><h2>Simulá un plan</h2></div></div>${buttonBar}<div class="fields">
      ${select('person','¿Quién tiene la deuda?',[['','Elegí una opción'],['mono','Monotributista'],['person','Persona responsable inscripta'],['company','Empresa'],['nonprofit','Entidad sin fines de lucro'],['excluded','Excluido del Monotributo']])}
      ${select('debtType','¿Qué deuda querés regularizar?',[['','Elegí una opción'],...taxOpts])}
      ${field('debt','Importe a regularizar (con intereses ya incluidos)','number','min="1" step="0.01" placeholder="Ej.: 1000000"')}
      ${select('smallStatus','¿Cómo figurás en ARCA? (MiPyME o pequeño contribuyente)',[['unknown','No lo sé'],['small','Micro, pequeña o pequeño contribuyente'],['medium1','Mediana tramo 1'],['medium2','Mediana tramo 2'],['other','Ninguna de las anteriores']])}
      ${field('originalDue','Vencimiento original de la deuda','date')}
      <div class="field"><label>Fecha de simulación en Argentina</label><input id="consolidation" readonly><span class="hint">La adhesión efectiva se confirma en ARCA.</span></div>
    </div><p class="hint">Los datos de ARCA son orientativos. Si no conocés tu categoría, podés dejar «No lo sé».</p>
    <div id="planChoices" class="notice">Simulación genérica de 1 a 12 cuotas. La cantidad elegida puede no estar habilitada para tu deuda en ARCA.</div>
    <div class="fields">${select('installments','¿En cuántas cuotas querés pagar?',[['','Primero completá tus datos']])}</div>
    <div class="fields">${field('monthlyRate','Tasa mensual de financiación (%)','number','max="100"')}</div><div id="ruleSource" class="hint"></div>
    <details class="advanced"><summary>Interés del segundo débito</summary><p>Si no se paga la cuota al primer vencimiento, el segundo intento suma interés por el atraso.</p><div class="fields">${field('lateMonthlyRate','Tasa mensual de mora (%)','number','max="100"')}</div><p class="hint">Referencia de ARCA: 2,75% mensual (Res. ME 823/2025). Se calcula interés simple sobre la cuota: tasa mensual ÷ 30 × 10 días corridos. Es una tasa distinta de la financiación, aunque ambas pueden coincidir. <a href="https://serviciosweb.afip.gob.ar/genericos/calculointeres/punitorios.aspx" target="_blank" rel="noopener">Consultar tasas oficiales</a></p></details>
    ${actions('Ver mi simulación')}<p class="hint">No presenta trámites. Confirmá deuda, requisitos y fechas en Mis Facilidades.</p>`;
    $('consolidation').value=arDisplay();let rows=[],last=null;
    function validCounts(){return Array.from({length:12},(_,i)=>i+1);}
    function candidates(k){if(!validCounts().includes(k)||!Number.isFinite(n('debt'))||n('debt')<=0||!v('person')||!v('debtType')||!v('monthlyRate')||!Number.isFinite(n('monthlyRate'))||n('monthlyRate')<0||n('monthlyRate')>100)return[];return[{id:'generico',name:'Simulación genérica · '+k+' cuotas',max:12,down:0,min:0,rate:n('monthlyRate'),source:src.permanente}];}
    function describe(){$('ruleSource').innerHTML=`Tasa editable para esta simulación. La referencia precargada corresponde a diciembre de 2026; si ARCA informó otra, reemplazala. <a href="${src.permanente}" target="_blank" rel="noopener">Referencia ARCA</a> · <a href="https://www.arca.gob.ar/misfacilidades/tasas/" target="_blank" rel="noopener">Consultar tasas actuales</a>`;}
    function update(){
      const oldK=v('installments'),ks=validCounts();
      $('installments').innerHTML='<option value="">Elegí la cantidad de cuotas</option>'+ks.map(k=>`<option value="${k}">${k} ${k===1?'cuota':'cuotas'}</option>`).join('');
      if(ks.includes(Number(oldK)))$('installments').value=oldK;
      $('installments').disabled=!ks.length;
      $('planChoices').textContent='Simulación genérica de 1 a 12 cuotas, sin anticipos obligatorios. El cronograma muestra la cuota y, por separado, el interés estimado si se paga en el segundo intento.';
      describe();
      last=null;$('resultContent').classList.add('hidden');$('emptyState').classList.remove('hidden');
    }
    form.addEventListener('change',e=>{update()});
    form.addEventListener('input',e=>{if(['debt','monthlyRate','lateMonthlyRate','originalDue'].includes(e.target.id))update()});
    $('example').onclick=()=>{$('person').value='company';$('debtType').value='general';$('debt').value='1000000';$('smallStatus').value='unknown';const due=new Date(arNow()+'T12:00:00Z');due.setUTCDate(1);due.setUTCMonth(due.getUTCMonth()-1);$('originalDue').value=due.toISOString().slice(0,10);$('monthlyRate').value='2.75';$('lateMonthlyRate').value='2.75';update();$('installments').value='12';describe()};
    const clear=()=>{for(const el of form.querySelectorAll('input,select')){if(el.tagName==='SELECT')el.selectedIndex=0;else el.value='';}$('consolidation').value=arDisplay();$('monthlyRate').value='2.75';$('lateMonthlyRate').value='2.75';update()};
    $('clear').onclick=clear;form.addEventListener('reset',e=>{e.preventDefault();clear()});
    form.addEventListener('submit',e=>{e.preventDefault();$('consolidation').value=arDisplay();const k=Number(v('installments')),r=candidates(k)[0];if(!r)return alert('Elegí quién tiene la deuda, el tipo de deuda y de 1 a 12 cuotas. Ingresá un importe mayor a cero y una tasa mensual entre 0 y 100%.');const amount=n('debt'),down=0,quota=annuity(amount,r.rate/100,k),total=quota*k,interest=total-amount;
      put('resultTitle',r.name);put('eligibility','Escenario genérico');$('eligibility').className='status-pill warn';
      const kpis=$('arcaReport').querySelector('.kpis');kpis.innerHTML=`<div class="kpi"><span>Anticipo no incluido</span><strong id="rDown">${money(down)}</strong></div><div class="kpi"><span>Cantidad de cuotas simuladas</span><strong>${k}</strong></div><div class="kpi hero-kpi"><span>Cuota estimada</span><strong id="rQuota">${money(quota)}</strong></div><div class="kpi"><span>Interés de financiación estimado</span><strong id="rCost">${money(interest)}</strong></div><div class="kpi"><span>Total estimado sin anticipo</span><strong id="rTotal">${money(total)}</strong></div>`;
      put('resultReason',`Fecha de simulación: ${arNow()} · Tasa mensual ${r.rate.toFixed(2)}% · ${r.name}.`);
      if(!v('lateMonthlyRate')||!Number.isFinite(n('lateMonthlyRate'))||n('lateMonthlyRate')<0||n('lateMonthlyRate')>100){$('resultContent').classList.add('hidden');last=null;return alert('La tasa mensual de mora debe estar entre 0 y 100%.');}
      const late=window.JATLatePayment(quota,n('lateMonthlyRate'),10);
      $('checkNotice').textContent='El total del plan supone que pagás a término: no suma mora. Si una cuota se paga en el segundo intento, abonás esa cuota más el interés indicado; no se cobran ambas columnas. Se estiman 10 días entre las fechas nominales 16 y 26. Si hay feriados o días inhábiles, ARCA traslada el débito al primer día hábil siguiente y la mora puede cambiar. La tasa elegida se mantiene como supuesto para las cuotas futuras. Confirmá fechas, tasa y plan habilitado en Mis Facilidades.';
      put('scheduleMeta',`${k} cuotas · ${r.rate}% mensual`);
      let comparison=$('secondDebitComparison');if(!comparison){comparison=document.createElement('div');comparison.id='secondDebitComparison';comparison.className='notice';$('scheduleMeta').parentElement.before(comparison);}
      comparison.innerHTML=`<strong>Si pagás en el segundo intento:</strong> cuota ${money(late.installment)} + interés estimado ${money(late.interest)} = <strong>${money(late.total)}</strong>.<br><small>Supuesto: 10 días corridos · Mora ${n('lateMonthlyRate').toLocaleString('es-AR')}% mensual. El importe real lo confirma ARCA.</small>`;
      $('arcaReport').querySelector('thead tr').innerHTML=['Cuota','Primer débito (16)','Cuota a término','Segundo intento (26)','Interés por atraso','Total segundo intento','Saldo a término'].map(x=>`<th>${x}</th>`).join('');
      let balance=amount-down;rows=[['JAT ESTUDIO CONTABLE · SIMULACIÓN ORIENTATIVA'],['Fecha',arNow()],['Régimen',r.name],['Tasa mensual de financiación',r.rate/100],['Tasa mensual de mora (supuesto)',n('lateMonthlyRate')/100],['Días corridos de mora estimados',10],['Cálculo del interés de mora','Cuota vencida × tasa mensual / 30 × 10 días; sin capitalización'],['Cuotas',k],['Deuda ingresada',amount],['Anticipo no incluido',down],['Cuota estimada',quota],['Interés de financiación',interest],['Total a término, sin mora',total],[$('checkNotice').textContent],[],['Cuota','Primer débito nominal','Cuota a término','Segundo intento nominal','Interés por atraso estimado','Total segundo intento estimado','Saldo pagando a término']];
      $('schedule').innerHTML=Array.from({length:k},(_,i)=>{const d=new Date(arNow()+'T12:00:00');d.setDate(1);d.setMonth(d.getMonth()+i+1);const fmt=day=>{d.setDate(day);return d.toLocaleDateString('es-AR')};const d16=fmt(16),d26=fmt(26),principal=quota-balance*r.rate/100;balance=Math.max(0,balance-principal);rows.push([i+1,d16,late.installment,d26,late.interest,late.total,balance]);return `<tr><td>${i+1}</td><td>${d16}</td><td>${money(late.installment)}</td><td>${d26}</td><td>${money(late.interest)}</td><td><strong>${money(late.total)}</strong></td><td>${money(balance)}</td></tr>`}).join('');
      $('emptyState').classList.add('hidden');$('resultContent').classList.remove('hidden');last=r;
    });
    $('arcaExcel').onclick=()=>last?downloadXLSX('JAT-simulacion-plan-ARCA.xlsx',{'Resumen y cronograma':rows}):alert('Primero calculá la simulación.');
    $('monthlyRate').value='2.75';$('lateMonthlyRate').value='2.75';update();
  }
  function profit(form){
    form.innerHTML=`<div class="section-title"><div><div class="step">Datos de un mes</div><h2>Ingresos y gastos</h2></div></div>${buttonBar}<h3>Ingresos</h3><div class="fields">${field('sales','Ventas del mes sin IVA recuperable')}${field('otherIncome','Otros ingresos del mes')}</div><h3>Costos ligados a ventas</h3><div class="fields">${field('materials','Costo de lo vendido')}${field('variableFees','Comisiones y otros costos variables')}${field('salesTaxes','Ingresos Brutos y otros tributos sobre ventas')}</div><p class="hint">Si compraste 100 unidades y vendiste 60, cargá el costo de las 60. No repitas IIBB en gastos fijos.</p><h3>Gastos fijos del mes</h3><div class="fields">${field('rent','Alquiler')}${field('payroll','Sueldos y cargas')}${field('services','Servicios y honorarios')}${field('otherFixed','Otros gastos y tasas fijas')}</div><p class="notice">Si recuperás el IVA de compras, cargá costos sin ese IVA. Si no lo recuperás, incluilo en el costo. La ganancia del mes no equivale a caja disponible: acá no se consideran cobros y pagos.</p>${actions('Ver resultado')}`;
    const ids=['sales','otherIncome','materials','variableFees','salesTaxes','rent','payroll','services','otherFixed'];let rows=[];
    const invalidate=()=>{rows=[];$('profitResult').classList.add('hidden');$('profitEmpty').classList.remove('hidden')};form.addEventListener('input',invalidate);form.addEventListener('change',invalidate);
    $('example').onclick=()=>{ids.forEach(id=>$(id).value='0');$('sales').value='1000000';$('materials').value='600000';$('rent').value='200000';invalidate()};
    const clear=()=>{ids.forEach(id=>$(id).value='');$('profitResult').classList.add('hidden');$('profitEmpty').classList.remove('hidden')};$('clear').onclick=clear;form.addEventListener('reset',()=>setTimeout(clear,0));
    form.addEventListener('submit',e=>{e.preventDefault();if(ids.some(id=>!Number.isFinite(n(id))||n(id)<0))return alert('Revisá los importes: usá números iguales o mayores a cero.');const sales=n('sales'),other=n('otherIncome'),variable=n('materials')+n('variableFees')+n('salesTaxes'),fixed=n('rent')+n('payroll')+n('services')+n('otherFixed'),result=sales+other-variable-fixed,contribution=sales-variable,ratio=sales?contribution/sales:0,be=other>=fixed&&variable===0&&sales===0?0:sales===0?null:other>=fixed?0:ratio>0?(fixed-other)/ratio:null,margin=sales?result/sales*100:0;
      put('pOperating',money(result));put('pMargin',sales?margin.toFixed(2).replace('.',',')+'%':'Sin ventas');put('pBreakEven',be===null?'No calculable':money(be));put('pContribution',money(contribution));put('profitHeadline',result>=0?'Ganancia estimada del mes':'Pérdida estimada del mes');put('profitStatus',result>=0?'Positivo':'A revisar');
      put('mainInsight',be===0?'Con los otros ingresos cargados ya se cubren los gastos fijos. Las ventas necesarias para cubrirlos son $0. La ganancia no equivale al dinero disponible en caja.':ratio<=0?'Con estos datos, cada venta no alcanza para cubrir sus propios costos y tributos. Vender más no genera un punto de equilibrio.':'Punto de equilibrio: las ventas necesarias para pagar los costos de lo vendido y los gastos fijos, sin ganar ni perder. Es una estimación; la ganancia no equivale al dinero disponible en caja.');
      if(!sales&&be===null)put('mainInsight','Para estimar cuánto necesitás vender, cargá un mes con ventas y los costos de esas ventas. Sin esa relación no podemos estimar el punto de equilibrio.');else if(contribution<0)put('mainInsight','Tus costos ligados a las ventas superan lo que vendés. Vender más con esa misma relación aumenta la pérdida. Revisá costos y precios; los otros ingresos no corrigen ese problema.');
      $('profitBars').innerHTML='';$('targetText').textContent='Punto de equilibrio: lo que necesitás vender para pagar los costos y gastos del negocio, sin ganar ni perder. En los escenarios de ventas ±10%, los costos variables cambian en la misma proporción y los gastos fijos se mantienen. La ganancia no es lo mismo que el dinero disponible en caja.';
      const scenarios=[['Ventas 10% menores',.9],['Ventas actuales',1],['Ventas 10% mayores',1.1]].map(([label,factor])=>{const s=sales*factor,r=s+other-variable*factor-fixed;return[label,s,r,s?r/s*100:0]});
      $('scenarioRows').innerHTML=scenarios.map(([label,s,r,m])=>`<tr><td>${label}</td><td>${money(s)}</td><td>${money(r)}</td><td>${m.toFixed(2).replace('.',',')}%</td></tr>`).join('');
      rows=[['JAT ESTUDIO CONTABLE · RENTABILIDAD'],['Ventas',sales],['Otros ingresos',other],['Costo de lo vendido',n('materials')],['Comisiones',n('variableFees')],['IIBB y tributos sobre ventas',n('salesTaxes')],['Gastos fijos',fixed],['Resultado',result],['Margen sobre ventas',margin/100],['Punto de equilibrio',be??'No alcanzable'],[],['Escenario','Ventas','Resultado','Margen'],...scenarios.map(([label,s,r,m])=>[label,s,r,m/100])];
      $('profitEmpty').classList.add('hidden');$('profitResult').classList.remove('hidden');
    });
    $('profitExcel').onclick=()=>rows.length?downloadXLSX('JAT-rentabilidad.xlsx',{'Resumen':rows}):alert('Primero calculá el resultado.');
    clear();
  }
  function price(form){
    form.innerHTML=`<div class="section-title"><div><div class="step">Precio de venta</div><h2>Definí tu precio</h2></div></div>${buttonBar}${select('fiscal','¿Cómo facturás? (opcional)',[['unknown','No lo sé / prefiero completar el IVA'],['mono','Monotributista'],['ri','Responsable inscripto'],['other','Exento u otra situación']])}<p class="hint">Revisá tu condición fiscal y el IVA aplicable. Si no corresponde discriminar IVA, dejalo en 0%. Esta opción no impide calcular.</p><div class="fields">
      ${field('product','Producto o servicio','text')}${field('baseCost','Costo total por unidad')}
      ${field('commission','Comisión del canal (%)')}${select('commissionBase','La comisión se aplica sobre',[['net','Importe neto sin IVA'],['gross','Total cobrado con IVA']])}
      ${field('salesTax','IIBB y otros tributos sobre la venta (%)')}${field('desiredMargin','Margen deseado sobre venta neta (%)')}
      ${field('discount','Descuento sobre precio de lista (%)')}${field('vat','IVA aplicable (%); 0 si no corresponde')}
      ${field('altCommission','Comisión de otro canal (%)')}</div>
      <p class="notice">Margen sobre venta = ganancia / venta neta. Recargo sobre costo = ganancia / costo. El IVA cobrado se muestra separado y no se considera ganancia.</p>${actions('Calcular precio')}`;
    const ids=['baseCost','commission','salesTax','desiredMargin','discount','vat','altCommission'];let rows=[];
    const invalidate=()=>{rows=[];$('priceResult').classList.add('hidden');$('priceEmpty').classList.remove('hidden')};form.addEventListener('input',invalidate);form.addEventListener('change',invalidate);
    $('example').onclick=()=>{$('product').value='Producto ejemplo';ids.forEach(id=>$(id).value='0');$('baseCost').value='1000';$('commission').value='10';$('desiredMargin').value='20';invalidate()};
    const clear=()=>{$('product').value='';ids.forEach(id=>$(id).value='');$('priceResult').classList.add('hidden');$('priceEmpty').classList.remove('hidden')};$('clear').onclick=clear;form.addEventListener('reset',()=>setTimeout(clear,0));
    form.addEventListener('submit',e=>{e.preventDefault();const cost=n('baseCost'),c=n('commission')/100,t=n('salesTax')/100,m=n('desiredMargin')/100,d=n('discount')/100,vat=n('vat')/100,gross=v('commissionBase')==='gross'?1+vat:1,den=1-m-t-c*gross;
      if(!Number.isFinite(cost)||cost<=0||ids.some(id=>!Number.isFinite(n(id))||n(id)<0)||ids.filter(id=>id!=='baseCost').some(id=>n(id)>100)||d>=1||den<=0)return alert('Revisá los datos: costo mayor a cero, porcentajes entre 0 y 100 y descuento menor a 100%. La suma del margen, tributos y comisión debe dejar una parte del precio para cubrir el costo.');
      const paidNet=cost/den,listNet=paidNet/(1-d),iva=paidNet*vat,paid=paidNet+iva,fee=paidNet*c*gross,tax=paidNet*t,profit=paidNet-cost-fee-tax,altFee=paidNet*n('altCommission')/100*gross,altProfit=paidNet-cost-altFee-tax;
      put('prProduct',v('product')||'Producto');$('priceReport').querySelector('.kpis').innerHTML=`<div class="kpi"><span>Precio de lista${vat?' con IVA':''}</span><strong>${money(listNet*(1+vat))}</strong></div><div class="kpi hero-kpi"><span>El cliente paga con descuento</span><strong id="prFinal">${money(paid)}</strong></div><div class="kpi"><span>IVA incluido</span><strong>${money(iva)}</strong></div><div class="kpi"><span>Después de comisión y tributos</span><strong>${money(paidNet-fee-tax)}</strong></div><div class="kpi"><span>Ganancia por unidad, descontado el costo</span><strong id="prProfit">${money(profit)}</strong></div><div class="kpi"><span>Margen sobre venta / recargo sobre costo</span><strong>${(profit/paidNet*100).toFixed(2).replace('.',',')}% / ${(profit/cost*100).toFixed(2).replace('.',',')}%</strong></div>`;
      $('priceInsight').textContent=`El cliente paga el precio con descuento. La comisión se calculó sobre ${v('commissionBase')==='gross'?'el total cobrado con IVA':'el importe neto sin IVA'}. “Después de comisión y tributos” todavía incluye el costo del producto; la ganancia por unidad ya lo descuenta. El IVA cobrado no se cuenta como ganancia.`;
      $('priceBars').innerHTML='';$('priceRows').innerHTML=`<tr><td>Canal principal</td><td>${money(paid)}</td><td>${money(fee)}</td><td>${money(tax)}</td><td>${money(profit)}</td><td>${(profit/paidNet*100).toFixed(2).replace('.',',')}%</td></tr><tr><td>Otro canal, mismo precio</td><td>${money(paid)}</td><td>${money(altFee)}</td><td>${money(tax)}</td><td>${money(altProfit)}</td><td>${(altProfit/paidNet*100).toFixed(2).replace('.',',')}%</td></tr>`;
      rows=[['JAT ESTUDIO CONTABLE · PRECIOS'],['Producto',v('product')],['Precio de lista',listNet*(1+vat)],['Total que paga el cliente',paid],['IVA',iva],['Comisión',fee],['Tributos',tax],['Después de comisión y tributos',paidNet-fee-tax],['Costo',cost],['Ganancia por unidad',profit],['Margen sobre venta',profit/paidNet],['Recargo sobre costo',profit/cost],['Otro canal: comisión',altFee],['Otro canal: ganancia',altProfit],['Otro canal: margen',altProfit/paidNet]];
      $('priceEmpty').classList.add('hidden');$('priceResult').classList.remove('hidden');
    });
    $('priceExcel').onclick=()=>rows.length?downloadXLSX('JAT-precios.xlsx',{'Resumen':rows}):alert('Primero calculá el precio.');
    clear();
  }
  document.addEventListener('DOMContentLoaded',boot);
})();
