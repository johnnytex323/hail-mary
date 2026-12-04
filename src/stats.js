// Daily "How you compare" report for social posts.
// Usage: node stats.js <day>   (needs Node 18+; reads the public stats function)
const fs=require('fs');const path=require('path');
const URL='https://hsfytzxelxwdytxkkgqa.supabase.co/rest/v1/rpc/day_stats',KEY='sb_publishable_wc8CHUjFfLiZtr8QJzxiYA_fkAtDXo2';
const P=eval(fs.readFileSync(path.join(__dirname,'prompts.js'),'utf8')+';P');
const TN=['Common','Uncommon','Rare','Elusive','Hail Mary'],YD=[8,12,15,18,20];
const pct=(a,b)=>b?Math.round(a/b*100)+'%':'–';
(async()=>{const d=+process.argv[2]||1;
 const r=await fetch(URL,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({d})});const s=await r.json();
 const n=s.n,Y=s.yards||{};let tot=0,td=0,best=0;for(const k in Y){tot+=+k*Y[k];if(+k>=100)td+=Y[k];best=Math.max(best,+k)}
 const date=new Date(2026,11,3+d).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
 let o=`# Drive #${d} · ${date}\n\n**${n} players** · average **${n?Math.round(tot/n):0} yards** · best **${best}** · touchdowns **${td}** (${pct(td,n)})\n`;
 const hooks=[];
 P.slice((d-1)*5,d*5).forEach((p,i)=>{const ans={};p.tiers.forEach((t,k)=>t&&t.split(',').forEach(a=>ans[a]=k));
  const rows=(s.picks||[]).filter(x=>x[0]===i+1).sort((a,b)=>b[2]-a[2]);const right=rows.filter(x=>ans[x[1]]!=null);
  const ok=right.reduce((a,x)=>a+x[2],0),hm=right.filter(x=>ans[x[1]]===4).reduce((a,x)=>a+x[2],0);
  const top=rows[0],rare=right.slice().sort((a,b)=>ans[b[1]]-ans[a[1]]||a[2]-b[2])[0];
  const allHM=p.tiers[4]?p.tiers[4].split(','):[],missed=allHM.filter(a=>!rows.some(x=>x[1]===a));
  o+=`\n## ${i+1}. ${p.t}\n- Got it right: **${pct(ok,n)}** · found a Hail Mary: **${pct(hm,n)}**\n`;
  if(top)o+=`- Most pinned: **${top[1]}** (${pct(top[2],n)}${ans[top[1]]==null?', a miss':', '+TN[ans[top[1]]]})\n`;
  const wrong=rows.filter(x=>ans[x[1]]==null)[0];if(wrong)o+=`- Most common miss: **${wrong[1]}** (${pct(wrong[2],n)})\n`;
  if(rare)o+=`- Deepest answer found: **${rare[1]}** (${TN[ans[rare[1]]]}, ${pct(rare[2],n)})\n`;
  if(missed.length)o+=`- Hail Marys nobody found: ${missed.join(', ')}\n`;
  if(n){const q=`“${p.t}”`;
   if(missed.length)hooks.push([3,`${q}: nobody pinned ${missed.join(' or ')}. All Hail Marys, worth 20 yards each.`]);
   if(hm&&hm/n<=.4)hooks.push([2,`${q}: only ${pct(hm,n)} of players found a Hail Mary.`]);
   if(wrong&&wrong[2]/n>=.15)hooks.push([2,`${q}: ${pct(wrong[2],n)} of players pinned ${wrong[1]}. It’s a miss.`]);
   if(ok/n<=.5)hooks.push([1,`${q}: only ${pct(ok,n)} of players got it right at all.`])}});
 o+=`\n## Ready-to-post lines\n`+(hooks.length?hooks.sort((a,b)=>b[0]-a[0]).slice(0,5).map(h=>'- '+h[1]).join('\n'):'- Not enough players yet.')+`\n\n_Post these after the day ends: they name answers._\n`;
 process.stdout.write(o)})();
