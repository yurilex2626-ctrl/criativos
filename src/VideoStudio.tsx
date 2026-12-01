import { useEffect, useRef, useState } from 'react';
import { Download, Play, Pause, RotateCcw, Sparkles, Volume2 } from 'lucide-react';

const DURATION = 15;

export default function VideoStudio() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(true);
  const [time, setTime] = useState(0);
  const [exporting, setExporting] = useState(false);
  const startAt = useRef(performance.now());
  const pausedAt = useRef(0);

  useEffect(() => {
    let raf = 0;
    const draw = (now: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
      const t = playing ? ((now - startAt.current) / 1000) % DURATION : pausedAt.current;
      if (playing) setTime(t);
      paint(ctx, t);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const toggle = () => {
    if (playing) { pausedAt.current = time; setPlaying(false); }
    else { startAt.current = performance.now() - pausedAt.current * 1000; setPlaying(true); }
  };

  const exportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !('MediaRecorder' in window)) return;
    setExporting(true);
    const stream = canvas.captureStream(30);
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType: mime });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    recorder.onstop = () => {
      const url = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' }));
      const a = document.createElement('a'); a.href = url; a.download = 'seu-cachorro-adestrado.webm'; a.click();
      URL.revokeObjectURL(url); stream.getTracks().forEach(track => track.stop()); setExporting(false);
    };
    // Capture a complete, uninterrupted 15-second loop.
    setPlaying(true); pausedAt.current = 0; startAt.current = performance.now();
    recorder.start(); window.setTimeout(() => { if (recorder.state !== 'inactive') recorder.stop(); }, DURATION * 1000);
  };

  return <main className="studio">
    <header className="topbar"><a className="brand" href="/video-studio"><span className="brand-mark"><Sparkles size={17} /></span> criativos<span className="brand-dot">.</span></a><span className="studio-label">VIDEO STUDIO <i /></span><span className="format-pill">STORY · 9:16</span></header>
    <section className="workspace">
      <div className="intro"><div className="eyebrow"><span /> CRIADOR DE VÍDEOS</div><h1>Uma conexão<br />que <em>corre até você.</em></h1><p>Uma história de carinho, em 15 segundos.<br />Pronta para compartilhar.</p></div>
      <div className="preview-column"><div className="preview-frame"><canvas ref={canvasRef} width={540} height={960} aria-label="Prévia de animação vertical sobre adestramento de cachorro" /><div className="preview-badge"><span /> AO VIVO</div></div><div className="timeline"><button className="control" onClick={toggle} aria-label={playing ? 'Pausar' : 'Reproduzir'}>{playing ? <Pause size={17} /> : <Play size={17} />}</button><div className="track"><div className="track-fill" style={{width:`${time / DURATION * 100}%`}} /><div className="track-knob" style={{left:`${time / DURATION * 100}%`}} /></div><span className="timecode">00:{String(Math.floor(time)).padStart(2,'0')} <small>/ 00:15</small></span><button className="control reset" onClick={() => {pausedAt.current=0;startAt.current=performance.now();setPlaying(true);}} aria-label="Reiniciar"><RotateCcw size={15} /></button></div></div>
      <aside className="side-panel"><div className="panel-heading"><span>SEU VÍDEO</span><span className="duration">15 SEC</span></div><div className="copy-card"><span className="copy-label">TEXTO DA CENA</span><p>Seu cachorro é bem adestrado?</p><p className="copy-second">Caso contrário, venha aprender hoje mesmo.</p><div className="copy-tags"><span>ENTRADA SEQUENCIAL</span><span>LOOP</span></div></div><div className="scene-list"><span className="copy-label">ROTEIRO</span><div className="scene"><b>01</b><span>Um encontro especial</span><i>0–5s</i></div><div className="scene"><b>02</b><span>Hora de aprender</span><i>5–10s</i></div><div className="scene"><b>03</b><span>Carinho sem limites</span><i>10–15s</i></div></div><button className="download" onClick={exportVideo} disabled={exporting}><Download size={17} />{exporting ? 'Gerando vídeo…' : 'Baixar vídeo'}<span>WEBM</span></button><div className="export-note"><Volume2 size={13} /> Vídeo animado · 1080 × 1920 · 30 FPS</div></aside>
    </section><footer className="footer"><span>FEITO PARA HISTÓRIAS QUE IMPORTAM</span><span>SEU PRÓXIMO MELHOR AMIGO ESTÁ ESPERANDO <span className="paw">✳</span></span></footer>
  </main>;
}

function rounded(ctx: CanvasRenderingContext2D, x:number,y:number,w:number,h:number,r:number) { ctx.beginPath(); ctx.roundRect(x,y,w,h,r); }
function paint(ctx: CanvasRenderingContext2D, t:number) {
  const w=ctx.canvas.width,h=ctx.canvas.height, s=w/540;
  ctx.save();ctx.scale(s,s);
  const bg=ctx.createLinearGradient(0,0,540,960);bg.addColorStop(0,'#f7dfc6');bg.addColorStop(.58,'#eab995');bg.addColorStop(1,'#c77d62');ctx.fillStyle=bg;ctx.fillRect(0,0,540,960);
  // Soft sun and layered hills
  ctx.fillStyle='rgba(255,248,222,.56)';ctx.beginPath();ctx.arc(420,230,100,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#dda783';ctx.beginPath();ctx.ellipse(110,670,300,235,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#bd8068';ctx.beginPath();ctx.ellipse(435,720,320,265,0,0,Math.PI*2);ctx.fill();
  // Ground
  ctx.fillStyle='#8c6958';ctx.fillRect(0,785,540,175);ctx.fillStyle='#a37a62';ctx.fillRect(0,785,540,6);
  // Delicate floating sparkles
  for(let i=0;i<13;i++){const x=(i*97+30)%520+10,y=(i*137+Math.sin(t*1.4+i)*18+105)%530+80;ctx.fillStyle=`rgba(255,250,231,${.35+.35*Math.sin(t*2+i)})`;ctx.beginPath();ctx.arc(x,y,2+(i%3),0,Math.PI*2);ctx.fill();}
  // Woman sitting at right, waving down to greet the pup
  ctx.fillStyle='#f3d8bd';ctx.beginPath();ctx.arc(408,592,36,0,Math.PI*2);ctx.fill();ctx.fillStyle='#493a38';ctx.beginPath();ctx.arc(405,577,39,Math.PI,Math.PI*2);ctx.lineTo(447,601);ctx.quadraticCurveTo(428,600,421,590);ctx.fill();
  ctx.fillStyle='#54766f';ctx.beginPath();ctx.moveTo(367,632);ctx.quadraticCurveTo(405,611,440,636);ctx.lineTo(475,785);ctx.lineTo(345,785);ctx.fill();
  ctx.strokeStyle='#f3d8bd';ctx.lineWidth=15;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(375,653);ctx.quadraticCurveTo(333,633,325,674);ctx.stroke();
  // Dog running toward her; coordinates ease from left to her lap, then reset on loop
  const progress=t<10?Math.min(1,t/10):1;const ease=progress*progress*(3-2*progress);const dogX=68+ease*230;const bounce=Math.sin(t*7)*13;
  ctx.save();ctx.translate(dogX,720+bounce);ctx.rotate(Math.sin(t*7)*.045);
  // tail wagging
  ctx.strokeStyle='#9b5d3c';ctx.lineWidth=13;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-44,-26);ctx.quadraticCurveTo(-70,-65+Math.sin(t*13)*17,-79,-40+Math.sin(t*13)*18);ctx.stroke();
  // legs mid-run
  ctx.strokeStyle='#9b5d3c';ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(-25,23);ctx.lineTo(-44,48+Math.sin(t*9)*12);ctx.moveTo(25,23);ctx.lineTo(40,48-Math.sin(t*9)*12);ctx.moveTo(-20,23);ctx.lineTo(-20,44-Math.sin(t*9)*11);ctx.moveTo(18,23);ctx.lineTo(10,46+Math.sin(t*9)*11);ctx.stroke();
  ctx.fillStyle='#c98355';ctx.beginPath();ctx.ellipse(0,0,53,34,-.05,0,Math.PI*2);ctx.fill();ctx.fillStyle='#a96344';ctx.beginPath();ctx.ellipse(-34,-28,14,23,-.5,0,Math.PI*2);ctx.fill();ctx.ellipse(35,-28,14,23,.5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d8986d';ctx.beginPath();ctx.arc(1,-31,26,0,Math.PI*2);ctx.fill();ctx.fillStyle='#44332f';ctx.beginPath();ctx.arc(-8,-35,3,0,Math.PI*2);ctx.arc(10,-35,3,0,Math.PI*2);ctx.fill();ctx.fillStyle='#49312c';ctx.beginPath();ctx.ellipse(1,-23,6,4,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#70443a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(2,-19,7,.2,2.8);ctx.stroke();ctx.fillStyle='#d78d83';ctx.beginPath();ctx.ellipse(2,-12,5,7,0,0,Math.PI*2);ctx.fill();
  // collar
  ctx.strokeStyle='#e9b452';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-18,-7);ctx.quadraticCurveTo(0,2,21,-6);ctx.stroke();ctx.fillStyle='#fff1cc';ctx.beginPath();ctx.arc(2,1,5,0,Math.PI*2);ctx.fill();ctx.restore();
  // Text overlay with timed entrance and subtle pop
  const alpha=(from:number,to:number)=>Math.max(0,Math.min(1,(t-from)/.45,(to-t)/.4));
  ctx.textAlign='center';ctx.fillStyle='rgba(71,49,43,.75)';rounded(ctx,117,67,306,35,18);ctx.fill();ctx.fillStyle='#fff5e8';ctx.font='600 13px Arial';ctx.fillText('UM AMOR QUE NÃO SE ENSINA…',270,90);
  if(t<5.8){const a=alpha(.3,5.8);ctx.globalAlpha=a;ctx.fillStyle='#543a34';ctx.font='800 43px Arial';ctx.fillText('Seu cachorro é',270,165);ctx.fillText('bem adestrado?',270,216);ctx.fillStyle='#fff5e8';rounded(ctx,165,238,210,5,3);ctx.fill();}
  if(t>=4.3){const a=alpha(4.3,10.5);ctx.globalAlpha=a;ctx.fillStyle='#fff5e8';ctx.font='700 29px Arial';ctx.fillText('Caso contrário,',270,166);ctx.fillText('venha aprender',270,207);ctx.fillStyle='#ffdb8d';ctx.font='800 32px Arial';ctx.fillText('hoje mesmo.',270,251);}
  if(t>=9.7){const a=alpha(9.7,14.9);ctx.globalAlpha=a;ctx.fillStyle='#fff5e8';ctx.font='700 25px Arial';ctx.fillText('Mais confiança.',270,166);ctx.fillStyle='#ffdf9d';ctx.font='800 32px Arial';ctx.fillText('Mais momentos',270,210);ctx.fillText('juntos.',270,250);}
  ctx.globalAlpha=1;ctx.fillStyle='#fff5e8';ctx.font='700 15px Arial';ctx.fillText('Adestramento com carinho',270,870);ctx.fillStyle='rgba(255,245,232,.72)';ctx.font='12px Arial';ctx.fillText('O melhor de vocês começa aqui',270,894);
  ctx.restore();
}
