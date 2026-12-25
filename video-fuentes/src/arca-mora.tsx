import React from 'react';
import {AbsoluteFill,Composition,Img,interpolate,registerRoot,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import plan from './arca-mora-plan.json';
import captions from './arca-mora-captions.json';

const content=[
 {label:'GUÍA DE USO',title:'Entendé cuánto pagarías',detail:'Simulá tus cuotas y compará el pago a término con el segundo intento.',image:'form-0',tags:['Sin clave fiscal','De 1 a 12 cuotas']},
 {label:'01 · TU SITUACIÓN',title:'Cargá los datos de tu deuda',detail:'Elegí quién tiene la deuda y qué querés regularizar. Si no conocés tu categoría, podés dejar «No lo sé».',image:'form-0',tags:['Tipo de contribuyente','Importe con intereses']},
 {label:'02 · LAS CUOTAS',title:'Elegí cuántas cuotas simular',detail:'La fecha del día se completa sola. La tasa de financiación y la de mora se pueden revisar por separado.',image:'form-1',tags:['Fecha automática','Tasas diferenciadas']},
 {label:'03 · EL RESULTADO',title:'Cuota + interés por atraso',detail:'Si falla el primer débito, el segundo intento suma interés. Mirá ambos importes antes de decidir.',image:'resultado-1',tags:['Primer intento: día 16','Segundo intento: día 26']},
 {label:'04 · GUARDÁ EL DETALLE',title:'Descargá y consultanos',detail:'El PDF y el Excel incluyen la cuota, el interés estimado y el total del segundo intento. Confirmá las condiciones en ARCA.',image:'resultado-1',tags:['Informe PDF','Planilla Excel']},
];

export const ArcaMora=()=>{
 const frame=useCurrentFrame();const{fps}=useVideoConfig();const time=frame/fps;
 let index=0;while(index<4&&time>=plan.boundaries[index+1])index++;
 const scene=content[index],local=time-plan.boundaries[index];
 const image=index===3&&local<4?'resultado-0':scene.image;
 const cue=captions.find(c=>time*1000>=c.startMs&&time*1000<c.endMs);
 return <AbsoluteFill style={{background:'#121a15',color:'#f8f5ec',fontFamily:'Arial,sans-serif',overflow:'hidden'}}>
  <AbsoluteFill style={{background:'radial-gradient(ellipse at 92% 0%,#c8aa6320,transparent 62%)'}}/>
  <div style={{position:'absolute',left:45,top:12,width:600,height:160,overflow:'hidden'}}><Img src={staticFile('logo-jat.jpeg')} style={{position:'absolute',width:550,left:0,top:-53,mixBlendMode:'screen',filter:'contrast(1.2)'}}/></div>
  <div style={{position:'absolute',right:70,top:70,color:'#d5b96e',fontSize:23,letterSpacing:4}}>RECURSOS GRATUITOS</div>
  <div style={{position:'absolute',left:65,top:216,width:530,opacity:interpolate(local,[0,.35],[0,1],{extrapolateRight:'clamp'}),translate:`0 ${interpolate(local,[0,.35],[16,0],{extrapolateRight:'clamp'})}px`}}>
   <div style={{fontSize:24,letterSpacing:3,color:'#d5b96e',fontWeight:700}}>{scene.label}</div>
   <h1 style={{fontFamily:'Georgia,serif',fontSize:63,fontWeight:500,lineHeight:1.07,letterSpacing:-1.8,margin:'30px 0'}}>{scene.title}</h1>
   <p style={{fontSize:31,lineHeight:1.42,color:'#e3e0d3'}}>{scene.detail}</p>
   <div style={{display:'flex',flexWrap:'wrap',gap:12,marginTop:30}}>{scene.tags.map(t=><span key={t} style={{padding:'13px 18px',border:'1px solid #c8aa6370',borderRadius:30,color:'#ead59f',fontSize:23}}>{t}</span>)}</div>
   {index===3&&local>=4?<div style={{marginTop:28,color:'#ead59f',fontSize:25,lineHeight:1.5}}>Ejemplo: <strong>$907,21</strong> de interés.<br/>Total segundo intento: <strong>$99.875,92</strong>.<br/><span style={{fontSize:21,color:'#c5c7bd'}}>10 días corridos · Mora 2,75% mensual.</span></div>:null}
  </div>
  <div style={{position:'absolute',left:660,right:60,top:190,height:690,display:'flex',alignItems:'center',justifyContent:'center',border:'1px solid #c8aa6366',borderRadius:20,background:'#1b241c',overflow:'hidden',opacity:interpolate(local,[0,.35],[0,1],{extrapolateRight:'clamp'})}}>
   <Img src={staticFile(`capturas/arca-${image}-mora.jpg`)} style={{width:'96%',height:'96%',objectFit:'contain',borderRadius:10}}/>
  </div>
  {cue?<div style={{position:'absolute',left:180,right:180,bottom:93,textAlign:'center',fontSize:34,fontWeight:600,lineHeight:1.3,whiteSpace:'pre-line',color:'#fff'}}><span style={{boxDecorationBreak:'clone',background:'#0b100fee',padding:'9px 18px',borderRadius:8}}>{cue.text}</span></div>:null}
  <div style={{position:'absolute',bottom:32,left:70,right:70,display:'flex',gap:24,alignItems:'center',color:'#d5b96e',fontSize:22}}><span>JAT ESTUDIO CONTABLE</span><div style={{flex:1,height:3,background:'#fff3'}}><div style={{width:`${100*time/plan.seconds}%`,height:3,background:'#d5b96e'}}/></div><span>Simulación orientativa · ARCA confirma el importe real</span></div>
 </AbsoluteFill>;
};
registerRoot(()=> <Composition id="ArcaSegundoDebito" component={ArcaMora} durationInFrames={Math.round(plan.seconds*20)} fps={20} width={1920} height={1080}/>);
