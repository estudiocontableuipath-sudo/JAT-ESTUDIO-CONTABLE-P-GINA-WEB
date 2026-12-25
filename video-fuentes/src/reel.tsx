import React from 'react';
import {AbsoluteFill,Img,Interactive,interpolate,staticFile,useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import captureSizes from './reel-capture-sizes.json';

const GOLD='#d5b96e';
const scenes=[
  {start:120,end:330,kicker:'01 / PLANES DE PAGO ARCA',title:'Organizá tus pagos.',detail:'Elegí las cuotas. Conocé cuánto pagarías.',image:'arca-resultado-mora.jpg',foot:'Ejemplo orientativo. Confirmá las condiciones en ARCA.'},
  {start:330,end:540,kicker:'02 / RENTABILIDAD',title:'¿Cuánto gana tu negocio?',detail:'Ingresos, costos y ventas para cubrir gastos.',image:'rentabilidad-resultado.png',foot:'El equilibrio es vender lo necesario para no ganar ni perder.'},
  {start:540,end:750,kicker:'03 / PRECIOS',title:'Poné un precio con criterio',detail:'Costos, comisiones y margen deseado.',image:'precios-resultado.png',foot:'Probá escenarios antes de cambiar tus precios.'},
];
const fade=(frame:number,length:number)=>interpolate(frame,[0,12,length-14,length],[0,1,1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});

const ArcaPreview=()=>{
  const local=useCurrentFrame()-120;
  return <div style={{position:'absolute',left:76,top:492,width:928,height:1050,border:'1px solid #d5b96e77',borderRadius:32,overflow:'hidden',background:'linear-gradient(145deg,#20221a,#0d110e)',boxShadow:'0 32px 65px #000b',translate:`0 ${interpolate(local,[0,22],[22,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}px`}}>
    <div style={{height:82,display:'flex',alignItems:'center',gap:10,padding:'0 30px',borderBottom:'1px solid #d5b96e44',background:'#111510'}}>
      <div style={{width:9,height:9,borderRadius:9,background:GOLD}}/><div style={{width:9,height:9,borderRadius:9,background:'#d5b96e66'}}/><div style={{width:9,height:9,borderRadius:9,background:'#d5b96e33'}}/>
      <Interactive.Div name="Direccion de la herramienta" style={{marginLeft:18,color:'#d6c79e',fontSize:21,letterSpacing:0.2}}>recursosgratuitos.jatestudio.com / arca</Interactive.Div>
    </div>
    <div style={{position:'absolute',left:24,top:108,width:880,height:550,overflow:'hidden',borderRadius:20,background:'#12160f'}}>
      <Img src={staticFile('capturas/arca-pagina-real-v3.jpg')} style={{position:'absolute',width:947.51,maxWidth:'none',left:-33.75,top:-2760.08}}/>
    </div>
    <Interactive.Div name="Interes del segundo intento" style={{position:'absolute',left:34,right:34,top:716,fontSize:36,lineHeight:1.15,color:'#f1e3bc',opacity:interpolate(local,[65,82],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}}>También ves el interés por atraso.</Interactive.Div>
    <div style={{position:'absolute',left:32,top:783,width:864,height:92,overflow:'hidden',borderRadius:16,opacity:interpolate(local,[74,92],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'}),translate:`0 ${interpolate(local,[74,92],[18,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}px`}}>
      <Img src={staticFile('capturas/arca-pagina-real-v3.jpg')} style={{position:'absolute',width:1016.67,maxWidth:'none',left:-76.31,top:-4310.33}}/>
    </div>
    <Interactive.Div name="Descargas de la simulacion" style={{position:'absolute',left:34,right:34,bottom:53,display:'flex',justifyContent:'space-between',alignItems:'center',paddingTop:26,borderTop:'1px solid #d5b96e44',fontSize:27,color:'#d4c8ac'}}><span>Tu simulación, para guardar.</span><span style={{color:GOLD,fontWeight:700}}>PDF + Excel ↗</span></Interactive.Div>
  </div>;
};

export const ReelJat=()=>{
  const frame=useCurrentFrame();
  const scene=scenes.find(s=>frame>=s.start&&frame<s.end);
  const intro=frame<120;
  const local=scene?frame-scene.start:intro?frame:frame-750;
  const opacity=fade(local,scene?210:intro?120:150);
  return <AbsoluteFill style={{background:'#0d0f0e',color:'#f7f5ed',fontFamily:'Arial,sans-serif',overflow:'hidden'}}>
    <AbsoluteFill><svg width="1080" height="1920" viewBox="0 0 2048 600" preserveAspectRatio="none"><image href={staticFile('logo-definitivo.jpg')} width="2048" height="2048"/></svg></AbsoluteFill>
    <AbsoluteFill style={{background:'linear-gradient(180deg,#06080799,#0b0e0cb3 45%,#060807e0)'}}/>
    {intro ? <div style={{opacity,position:'absolute',left:90,right:90,top:395}}>
      <div style={{fontSize:25,letterSpacing:5,color:GOLD}}>JAT ESTUDIO CONTABLE</div>
      <div style={{fontFamily:'Georgia,serif',fontSize:79,lineHeight:1.12,marginTop:32}}>Te presentamos nuestros recursos gratuitos.</div>
      <div style={{marginTop:70,borderTop:`1px solid ${GOLD}`}}>{['Simulador de plan de pago ARCA','Calculadora de rentabilidad','Calculadora de precios'].map((name,i)=><div key={name} style={{display:'flex',alignItems:'center',gap:27,padding:'35px 0',borderBottom:'1px solid #d5b96e55'}}><span style={{fontSize:50,color:GOLD,fontFamily:'Georgia,serif',minWidth:65}}>0{i+1}</span><span style={{fontSize:40,lineHeight:1.25}}>{name}</span></div>)}</div>
      <div style={{marginTop:48,fontSize:28,color:'#ddd2b8',letterSpacing:1}}>Gratis · Sin registro · Fácil de usar.</div>
    </div> : scene ? <div style={{opacity}}>
      <div style={{position:'absolute',left:80,top:150,right:80}}>
        <div style={{fontSize:25,letterSpacing:5,color:GOLD,fontWeight:700}}>{scene.kicker}</div>
        <div style={{fontFamily:'Georgia,serif',fontSize:70,lineHeight:1.06,marginTop:31,maxWidth:900}}>{scene.title}</div>
        <div style={{fontSize:34,color:'#ddd2b8',marginTop:22,lineHeight:1.25}}>{scene.detail}</div>
      </div>
      {scene.start===120?<ArcaPreview/>:<div style={{position:'absolute',left:76,top:492,width:928,height:1050,border:'2px solid #d5b96e99',borderRadius:32,overflow:'hidden',background:'#111510',boxShadow:'0 32px 65px #000b',transform:`translateY(${interpolate(local,[0,18],[16,0],{extrapolateRight:'clamp'})}px)`}}>
        <Img src={staticFile(`capturas/${scene.image}`)} style={{position:'absolute',left:24,top:20,width:880,maxWidth:'none',transform:`translateY(${-interpolate(local,[90,185],[0,Math.max(0,Object.entries(captureSizes).find(([key])=>scene.image.startsWith(key))![1].height*880/729-1010)],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}px)`}}/>
      </div>}
      <div style={{position:'absolute',left:80,right:80,top:1598,borderTop:`2px solid ${GOLD}`,paddingTop:26,fontSize:31,lineHeight:1.25,color:'#e8e0d1'}}>{scene.foot}</div>
      <div style={{position:'absolute',left:80,top:1772,fontSize:22,letterSpacing:2,color:GOLD}}>RECURSOS GRATUITOS · JATESTUDIO.COM</div>
    </div> : <div style={{opacity}}>
      <div style={{position:'absolute',left:80,right:80,top:460,textAlign:'center',fontSize:25,letterSpacing:5,color:GOLD}}>TRES HERRAMIENTAS · UN MISMO LUGAR</div>
      <Img src={staticFile('logo-definitivo.jpg')} style={{position:'absolute',left:0,top:460,width:1080,height:1080,objectFit:'contain',maskImage:'linear-gradient(to bottom,transparent 0%,black 22%,black 70%,transparent 90%)'}}/>
      <div style={{position:'absolute',left:100,right:100,top:1130,textAlign:'center',padding:'27px 0',borderTop:`1px solid ${GOLD}`,borderBottom:`1px solid ${GOLD}`,fontSize:42,lineHeight:1.3,color:'#f6edd5'}}>Te invitamos a utilizar nuestros recursos gratuitos.</div>
      <div style={{position:'absolute',left:80,right:80,top:1335,textAlign:'center',fontSize:30,color:GOLD}}>recursosgratuitos.jatestudio.com</div>
    </div>}
    <div style={{position:'absolute',bottom:75,left:80,right:80,height:3,background:'#ffffff24'}}><div style={{width:`${frame/900*100}%`,height:3,background:GOLD}}/></div>
    <Audio src={staticFile('audio/gemini-referencia-30.wav')} volume={f=>interpolate(f,[0,10,870,900],[0,0.95,0.95,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}/>
  </AbsoluteFill>;
};
