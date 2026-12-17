const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 10000;

app.use(express.json({limit:'50mb'}));
app.use(express.static(path.join(__dirname, 'public')));

// API KEY - INAKAA KWENYE RENDER ENVIRONMENT TU, SIO KWENYE CODE
const JSON2VIDEO_KEY = process.env.JSON2VIDEO_KEY || '';
const SHOTSTACK_KEY = process.env.SHOTSTACK_KEY || '';

app.post('/api/render', async (req, res) => {
  try{
    if(!JSON2VIDEO_KEY) return res.status(400).json({error:'Weka JSON2VIDEO_KEY kwenye Render Environment'});
    const { template, variables } = req.body;
    const response = await fetch('https://api.json2video.com/v2/movies', {
      method:'POST',
      headers:{ 'x-api-key': JSON2VIDEO_KEY, 'content-type':'application/json' },
      body: JSON.stringify({ template, variables })
    });
    const data = await response.json();
    res.json(data);
  }catch(e){ res.status(500).json({error:e.message}); }
});

app.get('/api/status/:id', async (req,res)=>{
  try{
    const r = await fetch(`https://api.json2video.com/v2/movies/${req.params.id}`, { headers:{ 'x-api-key': JSON2VIDEO_KEY } });
    const data = await r.json(); res.json(data);
  }catch(e){ res.status(500).json({error:e.message}); }
});

app.get('*', (req,res)=>{ res.sendFile(path.join(__dirname,'public','index.html')); });
app.listen(PORT, ()=> console.log(`NEXUS TV LIVE ${PORT}`));
