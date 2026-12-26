// Writes public/index.html from content.json.
const fs=require('fs'),path=require('path'),build=require('./public/shell.js');
const c=JSON.parse(fs.readFileSync(path.join(__dirname,'content.json'),'utf8'));
fs.writeFileSync(path.join(__dirname,'public/index.html'),build(c));
console.log('Built public/index.html');
