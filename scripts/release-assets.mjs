import {readFileSync,readdirSync} from 'node:fs';
const dir=new URL('../public/',import.meta.url);

// Explicit public files for both Vite and the dependency-free build. Old
// artwork, admin tools and development captures must stay out of the game.
export function releaseAssets(){
  const icons=[16,32,180,192,512].map(n=>'images/blitz-icon-'+n+'.png');
  const audio=readdirSync(new URL('audio/shift/',dir)).filter(f=>/^[a-z-]+\.mp3$/.test(f)).map(f=>'audio/shift/'+f);
  const files=new Map(['blitz.webmanifest','images/blitz-share.png',...icons,...audio]
    .map(name=>[name,readFileSync(new URL(name,dir))]));
  // ICO directory followed by two lossless PNG payloads for older clients.
  const header=Buffer.alloc(38),small=icons.slice(0,2).map(name=>files.get(name));
  header.writeUInt16LE(1,2);header.writeUInt16LE(2,4);
  small.forEach((bytes,i)=>{
    const k=6+i*16;
    header[k]=header[k+1]=16<<i;
    header.writeUInt16LE(1,k+4);header.writeUInt16LE(32,k+6);
    header.writeUInt32LE(bytes.length,k+8);header.writeUInt32LE(38+(i?small[0].length:0),k+12);
  });
  files.set('favicon.ico',Buffer.concat([header,...small]));
  files.set('robots.txt','User-agent: *\nAllow: /\nSitemap: https://beaversbathroomblitz.com/sitemap.xml\n');
  files.set('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://beaversbathroomblitz.com/</loc></url></urlset>\n');
  return files;
}
