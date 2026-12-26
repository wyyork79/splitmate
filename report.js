/* SplitMate local-only PDF export. A4, paginated, Unicode rendered by browser. */
function makeExpensePDF(g){
 const {rows,total}=calc(g),pending=transfers(rows),code=baseCode(g),fmt=n=>formatMoney(n,code),member=k=>name(g,k);
 const W=794,H=1123,M=48,R=W-M,B=H-58,scale=2;
 const canvas=document.createElement('canvas');canvas.width=W*scale;canvas.height=H*scale;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('此瀏覽器未能製作 PDF');
 ctx.scale(scale,scale);
 const pages=[];let y=0,number=0;
 const font=(size,bold=false)=>{ctx.font=(bold?'700 ':'400 ')+size+'px -apple-system, BlinkMacSystemFont, "PingFang HK", "Noto Sans CJK TC", "Microsoft JhengHei", Arial, sans-serif';ctx.textBaseline='top'};
 const draw=(s,x,yy,size=17,bold=false,color='#1d302a',align='left')=>{font(size,bold);ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(String(s),x,yy)};
 const rule=(yy,color='#dce4de')=>{ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(M,yy);ctx.lineTo(R,yy);ctx.stroke()};
 function wrap(s,width,size,bold=false){font(size,bold);const lines=[];for(const para of String(s??'').split(/\r?\n/)){let line='';for(const c of Array.from(para)){if(line&&ctx.measureText(line+c).width>width){lines.push(line);line=c}else line+=c}lines.push(line)}return lines}
 function startPage(){number++;ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);ctx.fillStyle='#143e36';ctx.fillRect(0,0,W,57);draw('SplitMate  ·  一齊分帳',M,18,19,true,'#ffffff');draw('分帳報告',R,20,16,false,'#d7eadf','right');y=76}
 function finishPage(){rule(H-45);draw('本機產生 · '+code+' 結算',M,H-32,13,false,'#63736d');draw('第 '+number+' 頁',R,H-32,13,false,'#63736d','right');const data=canvas.toDataURL('image/jpeg',0.92).split(',')[1];pages.push(Uint8Array.from(atob(data),c=>c.charCodeAt(0)))}
 function ensure(h){if(y+h>B){finishPage();startPage()}}
 function text(s,{size=17,bold=false,color='#1d302a',indent=0,gap=3}={}){const lh=Math.ceil(size*1.55);for(const l of wrap(s,R-M-indent,size,bold)){ensure(lh);draw(l,M+indent,y,size,bold,color);y+=lh}y+=gap}
 function heading(s){ensure(75);y+=13;ctx.fillStyle='#e3f1e8';ctx.fillRect(M,y,R-M,34);draw(s,M+12,y+7,19,true,'#143e36');y+=44}
 function pair(label,value,{indent=0,bold=false,color='#1d302a',size=17}={}){font(size,bold);const lh=Math.ceil(size*1.55),vs=String(value),vw=ctx.measureText(vs).width;if(vw>240){text(label,{size,bold,indent});text(vs,{size,bold,indent:indent+10,color});return}const lines=wrap(label,R-M-indent-vw-24,size,bold);ensure(lh);draw(vs,R,y,size,bold,color,'right');for(const l of lines){ensure(lh);draw(l,M+indent,y,size,bold);y+=lh}y+=3}
 function itemRule(){ensure(12);rule(y+3);y+=13}
 startPage();
 text(g.name,{size:31,bold:true,gap:5});
 text('報告日期：'+today()+'  ·  '+g.members.length+' 位成員  ·  '+g.expenses.length+' 筆洗費',{size:15,color:'#63736d'});
 heading('結算總覽');pair('總洗費（含扣款）',fmt(total),{bold:true,size:21,color:'#143e36'});pair('待結算金額',fmt(pending.reduce((s,p)=>s+p.amount,0)),{bold:true});pair('建議找數次數',pending.length+' 次');
 heading('最終找數方案');
 if(!pending.length)text('目前沒有未完成嘅找數。',{color:'#63736d'});else for(const p of pending)pair(member(p.from)+'  畀  '+member(p.to),fmt(p.amount),{bold:true,color:'#143e36'});
 heading('各人已付／應付');
 if(!rows.length)text('未有成員',{color:'#63736d'});
 for(const m of rows){ensure(100);pair(m.name,(m.balance>0?'應收 ':m.balance<0?'應畀 ':'已平衡 ')+fmt(Math.abs(m.balance)),{bold:true,color:m.balance<0?'#b34c36':'#236b4b'});pair('已付（代付）',fmt(m.paid),{indent:12});pair('應分攤洗費',fmt(m.owed),{indent:12});if(m.mahjong)pair('麻將淨輸贏',signedMoney(m.mahjong),{indent:12});itemRule()}
 heading('洗費明細');
 if(!g.expenses.length)text('未有洗費紀錄',{color:'#63736d'});
 const ordered=[...g.expenses].sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 for(const [i,e] of ordered.entries()){
  ensure(100);pair((i+1)+'. '+e.name,fmt(e.amount),{bold:true,color:e.amount<0?'#b34c36':'#143e36'});
  text(e.date+'  ·  '+(e.category||'其他')+'  ·  '+(e.amount<0?'扣款人：':'代付人：')+member(e.payer),{size:15,color:'#63736d'});
  if(e.fx&&e.fx.currency!==code){text('原幣：'+formatMoney(e.fx.originalAmount,e.fx.currency)+'  ·  匯率：1 '+e.fx.currency+' = HKD '+e.fx.rate+'  ·  '+(e.fx.rateDate||e.date),{size:14,color:'#63736d'})}
  text('分攤方式：'+(e.mode==='weighted'?'按份數分':e.mode==='custom'?'自訂金額':'平均分'),{size:15,color:'#63736d'});
  for(const [k,v] of Object.entries(e.shares)){const label=member(k)+(e.mode==='weighted'&&e.weights?.[k]?'（'+e.weights[k]+' 份）':'');pair(label,fmt(v),{indent:16,size:16})}
  itemRule();
 }
 if(rounds(g).length){heading('麻將輸贏紀錄');for(const r of [...rounds(g)].sort((a,b)=>String(a.date).localeCompare(String(b.date)))){ensure(90);text(r.date+'  ·  '+r.name,{bold:true});for(const [k,v] of Object.entries(r.entries))pair(member(k),signedMoney(v),{indent:12});itemRule()}}
 if(g.payments.length){heading('已過數紀錄');for(const p of [...g.payments].sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')))){ensure(65);pair(member(p.from)+'  畀  '+member(p.to),fmt(p.amount),{bold:true});text(p.date||'',{size:14,color:'#63736d'});itemRule()}}
 text('最終欠款已計入麻將輸贏及已記錄嘅過數（如有）。',{size:14,color:'#63736d'});
 finishPage();canvas.width=canvas.height=1;
 return imagePagesPDF(pages,W*scale,H*scale);
}
function imagePagesPDF(pages,w,h){
 const enc=new TextEncoder(),chunks=[],offsets=[0];let pos=0;
 const add=s=>{const b=typeof s==='string'?enc.encode(s):s;chunks.push(b);pos+=b.byteLength};
 const obj=(n,body)=>{offsets[n]=pos;add(n+' 0 obj\n');add(body);add('\nendobj\n')};
 const stream=(n,dict,bytes)=>{offsets[n]=pos;add(n+' 0 obj\n<< '+dict+' /Length '+bytes.byteLength+' >>\nstream\n');add(bytes);add('\nendstream\nendobj\n')};
 add('%PDF-1.4\n');add(new Uint8Array([37,226,227,207,211,10]));
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 pages.forEach((jpg,i)=>{const p=3+i*3,img=p+1,c=p+2;obj(p,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+img+' 0 R >> >> /Contents '+c+' 0 R >>');stream(img,'/Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',jpg);stream(c,'',enc.encode('q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n'))});
 const xref=pos;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');for(let i=1;i<offsets.length;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');return new Blob(chunks,{type:'application/pdf'});
}
let reportBusy=false;
async function exportPDF(g){
 if(reportBusy)return;reportBusy=true;toast('正在製作 PDF…');
 try{
  await new Promise(r=>setTimeout(r,30));
  const blob=makeExpensePDF(g),filename=(g.name.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').slice(0,100)||'SplitMate')+'－分帳報告－'+today()+'.pdf',file=new File([blob],filename,{type:'application/pdf'});
  const canShare=typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[file]});
  modal('分帳 PDF 報告','<p class="hint">已製作 A4 PDF，包含洗費明細、每人分攤及找數方案。可下載或直接分享。</p><p><b>'+esc(filename)+'</b></p><div class="toolbar"><button class="btn" type="button" id="pdfDownload">下載 PDF</button>'+(canShare?'<button class="btn primary" type="button" id="pdfShare">分享 PDF</button>':'')+'</div>','完成',()=>$('modal').close());
  $('pdfDownload').onclick=()=>{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);toast('已準備 PDF 下載')};
  if(canShare)$('pdfShare').onclick=async()=>{try{await navigator.share({files:[file],title:'分帳報告'})}catch(err){if(err.name!=='AbortError')toast('分享未成功，請使用下載 PDF')}};
 }catch(err){toast('未能製作 PDF：'+err.message)}finally{reportBusy=false}
}
