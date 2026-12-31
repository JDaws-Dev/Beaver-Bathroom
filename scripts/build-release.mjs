// Standalone root-domain release. Reads no environment files or credentials.
import {mkdirSync,readFileSync,writeFileSync,existsSync,readdirSync,statSync} from 'node:fs';
import {releaseAssets} from './release-assets.mjs';
const root=new URL('../',import.meta.url);
const out=new URL('release-3d/',root);
const files=releaseAssets();
const read=file=>readFileSync(new URL(file,root),'utf8');
const html=read('blitz.html');
files.set('index.html',html);
function collect(file){
  if(files.has(file))return;
  if(!/^src\/world\/[a-z-]+\.(?:css|js|svg)$/.test(file))throw Error('Unexpected asset '+file);
  const text=read(file);
  files.set(file,text);
  for(const [,name] of text.matchAll(/(?:from\s*['"]|import\(['"]|url\(['"]?)\.\/([\w.-]+)/g))collect('src/world/'+name);
}
for(const [,file] of html.matchAll(/(?:href|src)="\/([^"]+)"/g))collect(file);
for(const icon of JSON.parse(files.get('blitz.webmanifest')).icons)collect(icon.src);
if(existsSync(out)){
  for(const name of readdirSync(out,{recursive:true})){
    const info=statSync(new URL(name,out));
    if(!info.isDirectory()&&!files.has(name))throw Error('Unexpected file in release-3d, use a fresh output folder: '+name);
  }
}
let size=0;
for(const [name,body] of files){
  const target=new URL(name,out);
  mkdirSync(new URL('.',target),{recursive:true});
  writeFileSync(target,body);
  size+=Buffer.byteLength(body);
}
console.log('Static build',files.size,'files,',size,'bytes in release-3d/');
