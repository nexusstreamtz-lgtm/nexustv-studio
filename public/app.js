let img=null, template='breaking', recorder, chunks=[], animating=true, startTime=Date.now(), currentBlob=null;
const canvas=document.getElementById('c'), ctx=canvas.getContext('2d');
const audioEl=document.getElementById('audio');

// Music za kujengea ndani - weka link za mp3 zako hapa
const MUSICS={
 amapiano:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
 bongo:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
 news:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
 gospel:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'
};

function setT(t,el){ template=t; document.querySelectorAll('.temp').forEach(b=>b.classList.remove('active')); el.classList.add('active'); }

document.getElementById('pic').addEventListener('change',e=>{
 let r=new FileReader(); r.onload=()=>{ img=new Image(); img.onload=()=>{document.getElementById('previewImg').src=r.result; document.getElementById('previewImg').style.display='block';}; img.src=r.result; }; r.readAsDataURL(e.target.files[0]);
});
document.getElementById('musicSelect').addEventListener('change',e=>{
 if(e.target.value=='custom'){ document.getElementById('musicFile').style.display='block'; }
 else if(MUSICS[e.target.value]){ audioEl.src=MUSICS[e.target.value]; }
});
document.getElementById('musicFile').addEventListener('change',e=>{ audioEl.src=URL.createObjectURL(e.target.files[0]); });

function draw(t){
 ctx.fillStyle='#000'; ctx.fillRect(0,0,1080,1920);
 if(img){
   let zoom=1+t*0.25; let w=1080*zoom, h=1920*zoom;
   let s=Math.max(w/img.width,h/img.height); let dw=img.width*s, dh=img.height*s;
   ctx.drawImage(img,(1080-dw)/2,(1920-dh)/2,dw,dh);
 } else {
   ctx.fillStyle='#111'; ctx.fillRect(0,0,1080,1920); ctx.fillStyle='#fff'; ctx.font='bold 60px sans-serif'; ctx.textAlign='center'; ctx.fillText('WEKA PICHA YAKO',540,960);
 }
 let themes={breaking:['#FF0000','🔴 BREAKING NEWS'],birthday:['#FFD700','🎂 HAPPY BIRTHDAY'],sports:['#00C853','⚽ SPORTS LIVE'],trending:['#FF6D00','🔥 TRENDING NOW'],gospel:['#7C4DFF','🙏 GOSPEL']};
 let [color,label]=themes[template];
 let g=ctx.createLinearGradient(0,1100,0,1920); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,0.95)'); ctx.fillStyle=g; ctx.fillRect(0,1100,1080,820);
 // Top Bar NEXUSTV
 ctx.fillStyle=color; ctx.fillRect(0,0,1080,110);
 ctx.fillStyle='#fff'; ctx.font='900 58px sans-serif'; ctx.textAlign='left'; ctx.fillText('NEXUSTV',30,75);
 ctx.textAlign='right'; ctx.font='bold 35px sans-serif'; ctx.fillText('LIVE',1020,70);
 // Bottom
 ctx.textAlign='center';
 let bounce=Math.sin(t*8)*8;
 ctx.fillStyle='#fff'; ctx.font='900 85px sans-serif';
 // Wrap title
 let title=document.getElementById('title').value||'NEXUSTV';
 ctx.fillText(title.substring(0,22),540,1580+bounce);
 ctx.font='38px sans-serif'; ctx.fillStyle=color;
 ctx.fillText(document.getElementById('subtitle').value||'Follow @nexustv',540,1680);
 ctx.fillStyle='#fff'; ctx.font='bold 28px sans-serif';
 ctx.fillText('NEXUSTV • TikTok • Instagram • YouTube',540,1830);
}
function loop(){ if(!animating) return; let el=(Date.now()-startTime)/1000; draw((el%5)/5); requestAnimationFrame(loop); }
loop();

function startRec(){
 chunks=[]; document.getElementById('result').style.display='none';
 let stream=canvas.captureStream(30);
 let audioCtx=new (window.AudioContext||window.webkitAudioContext)();
 let dest=audioCtx.createMediaStreamDestination();
 try{ let src=audioCtx.createMediaElementSource(audioEl); src.connect(dest); src.connect(audioCtx.destination); }catch(e){}
 let combined=new MediaStream([...stream.getVideoTracks(),...dest.stream.getAudioTracks()]);
 recorder=new MediaRecorder(combined,{mimeType:'video/webm'});
 recorder.ondataavailable=e=>chunks.push(e.data);
 recorder.onstop=()=>{
   currentBlob=new Blob(chunks,{type:'video/webm'});
   let url=URL.createObjectURL(currentBlob);
   document.getElementById('resultVideo').src=url;
   let dl=document.getElementById('dlBtn'); dl.href=url; dl.download='nexustv-video.webm';
   document.getElementById('result').style.display='block';
   document.getElementById('result').scrollIntoView({behavior:'smooth'});
 };
 recorder.start(); audioEl.play();
 document.getElementById('recBtn').textContent='🔴 Inarekodi... Bonyeza Maliza';
}
function stopRec(){ if(recorder){ recorder.stop(); audioEl.pause(); document.getElementById('recBtn').textContent='⏺ REC - Tengeneza Video'; } }
async function shareNative(){
 if(!currentBlob) return alert('Tengeneza video kwanza');
 let file=new File([currentBlob],'nexustv-video.webm',{type:'video/webm'});
 if(navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file],title:'NEXUSTV Video',text:'Video mpya kutoka NEXUSTV'}); }
 else{ alert('Pakua video kwanza, kisha itume manually kwenye TikTok/IG'); }
}
draw(0);
