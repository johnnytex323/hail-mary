// Builds index.html from game.html: embeds simplified US state outlines (us-atlas, Albers USA) and projected campus points.
const fs=require('fs'),path=require('path');
const M=process.env.GEO_MODULES||path.join(__dirname,'node_modules');
const topo=require(M+'/us-atlas/states-albers-10m.json');const topoLL=require(M+'/us-atlas/states-10m.json');
const tc=require(M+'/topojson-client'),ts=require(M+'/topojson-simplify'),d3=require(M+'/d3-geo');
const pre=ts.presimplify(topo);const simp=ts.simplify(pre,ts.quantile(pre,0.35));
const fc=tc.feature(simp,simp.objects.states);
const skip=new Set(['Alaska','Puerto Rico','United States Virgin Islands','Guam','American Samoa','Commonwealth of the Northern Mariana Islands']);
const gp=d3.geoPath();const r=n=>Math.round(n*10)/10;
const states=fc.features.filter(f=>!skip.has(f.properties.name)).map(f=>({n:f.properties.name,d:gp(f).replace(/-?\d+\.\d+/g,m=>r(+m))}));
let b=[1e9,1e9,-1e9,-1e9];for(const f of fc.features){if(skip.has(f.properties.name))continue;const[[x0,y0],[x1,y1]]=gp.bounds(f);b=[Math.min(b[0],x0),Math.min(b[1],y0),Math.max(b[2],x1),Math.max(b[3],y1)]}
const nation=gp(tc.merge(simp,simp.objects.states.geometries.filter(g=>!skip.has(g.properties.name)))).replace(/-?\d+\.\d+/g,m=>r(+m));
const src=fs.readFileSync(path.join(__dirname,'game.html'),'utf8');
const S=src.match(/const S=`([^`]+)`/)[1].split(';').map(x=>x.split('|'));
const proj=d3.geoAlbersUsa().scale(1300).translate([487.5,305]);
const xy={};for(const[n,a,o]of S){const p=proj([+o,+a]);if(!p)throw n;xy[n]=[r(p[0]),r(p[1])];
  const LL=tc.feature(topoLL,topoLL.objects.states).features;let st=LL.find(f=>d3.geoContains(f,[+o,+a]));for(let d=.02;!st&&d<.5;d+=.02)for(const[dx,dy]of[[d,0],[-d,0],[0,d],[0,-d]])if(!st)st=LL.find(f=>d3.geoContains(f,[+o+dx,+a+dy]));xy[n].push(st?st.properties.name:'');}
const geo=`const GEO=${JSON.stringify({b:b.map(r),states,nation,xy})};`;
const prompts=fs.readFileSync(path.join(__dirname,'prompts.js'),'utf8');
const sets=fs.readFileSync(path.join(__dirname,'sets.js'),'utf8');
{const CONF=eval(sets+';CONF');const seen={};for(const[c,l]of CONF)for(const n of l.split(',')){if(!xy[n])throw new Error('sets.js: unknown school '+n+' in '+c);if(seen[n])throw new Error('sets.js: '+n+' in '+seen[n]+' and '+c);seen[n]=c}}
fs.writeFileSync(path.join(__dirname,'..','index.html'),src.replace('/*GEO*/',()=>geo).replace('/*PROMPTS*/',()=>prompts).replace('/*SETS*/',()=>sets));
console.log('states',states.length,'bytes',geo.length,'bounds',b.map(r));
