const fs=require('fs');const p=f=>fs.readFileSync(__dirname+'/src/'+f,'utf8');
const js=['cards.js','engine.js','ui.js'].map(p).join('\n');
fs.writeFileSync(__dirname+'/index.html',p('template.html').replace('/*DATA*/',()=>js));
console.log('ok',fs.statSync(__dirname+'/index.html').size);
