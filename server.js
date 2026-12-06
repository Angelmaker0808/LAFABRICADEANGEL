const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const STATIC_DIR = path.join(__dirname, 'miwebdeimpresion10');

app.use(express.static(STATIC_DIR, { extensions: ['html'] }));
app.use('/miwebdeimpresion10', express.static(STATIC_DIR, { extensions: ['html'] }));

app.get('/', (req, res) => {
  res.sendFile(path.join(STATIC_DIR, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Estudio Terra running at http://${HOST}:${PORT}`);
});
