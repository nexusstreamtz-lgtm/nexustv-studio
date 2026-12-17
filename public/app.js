let files = [];
let selectedTpl = 'bashasha';

document.getElementById('upload').addEventListener('change', (e)=>{
  files = [...e.target.files].slice(0,20);
  const prev = document.getElementById('preview');
  prev.innerHTML = '';
  files.forEach(f=>{
    const img = document.createElement('img');
    img.src = URL.createObjectURL(f);
    prev.appendChild(img);
  });
});

document.querySelectorAll('.tpl').forEach(btn=>{
  btn.onclick = ()=>{
    document.querySelectorAll('.tpl').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    selectedTpl = btn.dataset.tpl;
  }
});

document.getElementById('makeBtn').onclick = async ()=>{
  if(files.length < 2){ alert('Weka angalau picha 2'); return; }
  const status = document.getElementById('status');
  status.innerHTML = '⏳ Inatengeneza video yako ya NexusTV... Tafadhali subiri 20-30 sec...';

  // TUNA-TUMIA CANVAS + MediaRecorder - Inafanya kazi kwenye simu 100% bila server kubwa
  const canvas = document.createElement('canvas');
  const ratio = document.getElementById('ratio').value;
  if(ratio==='9:16'){ canvas.width=720; canvas.height=1280; }
  else if(ratio==='1:1'){ canvas.width=720; canvas.height=720; }
  else{ canvas.width=1280; canvas.height=720; }
  const ctx = canvas.getContext('2d');

  const topText = document.getElementById('topText').value;
  const bottomText = document.getElementById('bottomText').value;

  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, {mimeType:'video/webm;codecs=vp9'});
  let chunks=[];
  recorder.ondataavailable = e=>chunks.push(e.data);
  recorder.onstop = ()=>{
    const blob = new Blob(chunks,{type:'video/mp4'});
    const url = URL.createObjectURL(blob);
    document.getElementById('finalVideo').src = url;
    document.getElementById('downloadBtn').href = url;
    document.getElementById('resultCard').style.display='block';
    status.innerHTML = '✅ Imetengenezwa! Download hapa chini.';
    window.scrollTo(0, document.body.scrollHeight);
  };
  recorder.start();

  // Templates Colors
  const colors = {
    bashasha:['#FFD700','#ff0000'],
    love:['#ff2d55','#ff8fab'],
    movie:['#00ff00','#000'],
    tiktok:['#00f2ea','#ff0050'],
    birthday:['#ff9a00','#ff00a8']
  };

  let idx=0;
  const images = await Promise.all(files.map(f=>{
    return new Promise(res=>{
      const im=new Image(); im.onload=()=>res(im); im.src=URL.createObjectURL(f);
    })
  }));

  const interval = setInterval(()=>{
    const img = images[idx % images.length];
    // Draw Cover
    ctx.fillStyle='#000'; ctx.fillRect(0,0,canvas.width,canvas.height);
    // Cover fit
    const scale = Math.max(canvas.width/img.width, canvas.height/img.height);
    const w=img.width*scale, h=img.height*scale;
    ctx.drawImage(img,(canvas.width-w)/2,(canvas.height-h)/2,w,h);
    // Gradient
    const g=ctx.createLinearGradient(0,0,0,canvas.height);
    g.addColorStop(0,'rgba(0,0,0,0.7)'); g.addColorStop(0.5,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,0.85)');
    ctx.fillStyle=g; ctx.fillRect(0,0,canvas.width,canvas.height);
    // Zoom effect
    // Text
    ctx.textAlign='center';
    ctx.fillStyle=colors[selectedTpl][0];
    ctx.font=`900 ${canvas.width*0.07}px Arial`;
    ctx.fillText(topText, canvas.width/2, 90);
    ctx.fillStyle='#fff';
    ctx.font=`800 ${canvas.width*0.08}px Arial`;
    ctx.fillText(bottomText, canvas.width/2, canvas.height-60);
    // NexusTV Watermark
    ctx.font='700 22px Arial'; ctx.fillStyle='#FFD700';
    ctx.fillText('NEXUS TV • OFFICIAL', canvas.width/2, canvas.height-20);
    // Progress
    ctx.fillStyle='#ff0000'; ctx.fillRect(0,canvas.height-5, canvas.width*((idx%images.length+1)/images.length),5);
    idx++;
  }, 2000); // Kila picha sekunde 2

  setTimeout(()=>{
    clearInterval(interval);
    recorder.stop();
  }, images.length*2000);
};
