const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 10000;

// Tumia public kama folder kuu
app.use(express.static(path.join(__dirname, 'public')));

// Kila link nyingine irudi kwenye index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`NEXUS TV LIVE kwenye port ${PORT}`);
});
