document.addEventListener('DOMContentLoaded',()=>{
 const root=new URL('../',document.querySelector('script[src*="/premium.js"]').src);
 const activeForm=document.querySelector('form');
 // Tutoriales con pantallas actuales, voz original y subtítulos incorporados.
 const footer=document.querySelector('.footer');if(!footer)return;
 const guides={arcaForm:['arca','Cómo usar el simulador de ARCA'],profitForm:['rentabilidad','Cómo leer la rentabilidad'],priceForm:['precios','Cómo calcular tu precio de venta']};
 const guide=guides[activeForm?.id];
 if(guide){const clip=guide[0]==='arca'?'guia-arca-segundo-debito':`guia-${guide[0]}-actualizada`;const mediaRevision=guide[0]==='arca'?'?v=arca-ampliada-1':'';const track=guide[0]==='arca'?'':`<track kind="captions" src="${root}assets/videos/${clip}.vtt" srclang="es" label="Español" default>`;const block=document.createElement('section');block.className='jat-guide';block.innerHTML=`<div class="eyebrow">Guía paso a paso</div><h2>${guide[1]}</h2><p>Cómo cargar los datos, interpretar el resultado y descargarlo.</p><video controls playsinline preload="metadata" poster="${root}assets/videos/${clip}.png${mediaRevision}"><source src="${root}assets/videos/${clip}.mp4${mediaRevision}" type="video/mp4">${track}</video>`;document.querySelector('.hero')?.after(block);}
 if(!activeForm){const promo=document.createElement('section');promo.className='jat-guide';promo.innerHTML=`<div class="eyebrow">Conocé los tres recursos</div><h2>Una ayuda práctica para tu negocio.</h2><p>Te invitamos a utilizar nuestros recursos gratuitos: simulador ARCA, rentabilidad y precios.</p><video controls playsinline preload="metadata" style="max-width:380px;aspect-ratio:9/16;margin:20px auto" poster="${root}assets/videos/reel-jat-plan-de-pago-30s.png"><source src="${root}assets/videos/reel-jat-plan-de-pago-30s.mp4" type="video/mp4"></video><p><a class="btn gold" href="${root}descargar-reel/">Ver y descargar la presentación ↗</a></p>`;document.getElementById('herramientas')?.after(promo);}
 const section=document.createElement('section');section.className='downloads';section.innerHTML=`<div class="eyebrow">Plantillas gratuitas</div><h2>Seguí trabajando en Excel.</h2><p>Elegí la plantilla para tu necesidad. Empezá por las instrucciones y reemplazá los datos de ejemplo por los de tu negocio.</p><div class="download-grid"><a download href="${root}modelos/JAT-rentabilidad.xlsx"><b>Rentabilidad mensual ↗</b><span>Ventas, costos, presupuesto y resultado mensual. Descargar .xlsx</span></a><a download href="${root}modelos/JAT-costos-ingresos.xlsx"><b>Costos e ingresos PyME ↗</b><span>Control de ingresos, gastos y flujo de fondos. Descargar .xlsx</span></a><a download href="${root}modelos/JAT-precios.xlsx"><b>Precios por producto ↗</b><span>Hasta 100 productos, costos, comisiones, tributos y margen. Descargar .xlsx</span></a></div>`;footer.before(section);
 const contact=document.createElement('section');contact.className='contact-band';contact.innerHTML='<div><div class="eyebrow">JAT Estudio Contable</div><h2>Hablemos de tu negocio.</h2><p>Atención virtual, reuniones con cita previa en San Martín, Mendoza, y visitas a empresas de la zona.</p><a href="mailto:jatestudiocontable18@gmail.com">jatestudiocontable18@gmail.com</a></div><a class="btn" href="https://wa.me/542634512677" target="_blank" rel="noopener">Consultar por WhatsApp ↗</a>';footer.before(contact);
 const form=document.querySelector('form');if(!form)return;
 const schedule=document.getElementById('schedule');
 if(schedule){const labels=()=>[...document.querySelectorAll('#arcaReport thead th')].map(x=>x.textContent);new MutationObserver(()=>schedule.querySelectorAll('tr').forEach(r=>[...r.cells].forEach((c,i)=>c.dataset.label=labels()[i]))).observe(schedule,{childList:true});
 const kpis=document.querySelector('#arcaReport .kpis');const band=document.createElement('div');band.className='cost-band hidden';band.setAttribute('role','status');kpis?.after(band);
 const updateCost=()=>{const debt=window.JATParseAmount(document.getElementById('debt')?.value)||0;const cost=Number((document.getElementById('rCost')?.textContent||'').replace(/[^\d,.-]/g,'').replace(/\./g,'').replace(',','.'));if(!debt||!Number.isFinite(cost)){band.classList.add('hidden');return}const share=100*cost/debt;const level=share<10?'low':share<25?'mid':'high';band.className='cost-band '+level;band.innerHTML=`<span>Costo de financiación estimado</span><strong>${share.toLocaleString('es-AR',{maximumFractionDigits:1})}% de la deuda ingresada</strong><small>El color compara el costo del plan con la deuda; no evalúa tu capacidad de pago.</small>`};
 if(kpis)new MutationObserver(updateCost).observe(kpis,{childList:true,characterData:true,subtree:true});document.getElementById('debt')?.addEventListener('input',()=>band.classList.add('hidden'));}
 // Los ejemplos se cargan sólo a pedido. Nunca se presentan como datos del cliente.
 const badge=document.createElement('p');badge.className='notice hidden';badge.textContent='Este es un ejemplo ficticio. Reemplazá los datos por los de tu negocio.';form.querySelector('.form-toolbar')?.after(badge);
 form.querySelector('#example')?.addEventListener('click',()=>badge.classList.remove('hidden'));
 form.addEventListener('input',()=>badge.classList.add('hidden'));
 form.querySelectorAll('input[type=number]').forEach(input=>{input.addEventListener('focus',()=>input.select())});
});





