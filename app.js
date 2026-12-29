const $=id=>document.getElementById(id);
const canvas=$("stage"),ctx=canvas.getContext("2d");let assets=[],scenes=[],sceneIndex=0,projectNames=[];
const ratioSizes={portrait:[720,1280],square:[900,900],landscape:[1280,720]};
function setStatus(s){$("status").textContent=s}
function resizeStage(){const [w,h]=ratioSizes[$("ratio").value];canvas.width=w;canvas.height=h;drawScene()}
$("ratio").addEventListener("change",resizeStage);
$("media").addEventListener("change",e=>{assets=[];$("thumbs").innerHTML="";[...e.target.files].forEach(file=>{const url=URL.createObjectURL(file);const item={file,url,type:file.type.startsWith("video")?"video":"image"};assets.push(item);const el=document.createElement(item.type==="video"?"video":"img");el.src=url;if(item.type==="video")el.muted=true;$("thumbs").append(el)});$("fileCount").textContent=assets.length?`${assets.length} ملف`:"لم تتم إضافة ملفات"});
function analyzeBrief(raw){
 const text=raw.trim()||"إعلان أنيق لمنتج مميز";
 const parts=text.split(/[،,؛;.!؟\n]+/).map(x=>x.trim()).filter(Boolean);
 const stop=/^(اعلان|إعلان|صمم|اصنع|اريد|أريد|منتج|فيديو|صورة|تسويقي|جذاب|جميل)$/i;
 const product=(parts.find(x=>x.length>2&&!stop.test(x))||"منتجك المميز").slice(0,54);
 const benefits=parts.filter(x=>x!==product&&x.length>3).slice(0,3);
 const action=(/واتساب|whatsapp/i.test(text)?"تواصل معنا عبر واتساب":/خصم|تخفيض|عرض/i.test(text)?"استفد من العرض الآن":"اطلبه الآن");
 const headline=(/عطر|برفان|عطور/i.test(text)?"حضورك يبدأ من عطرك":/مكياج|جمال|بشرة|كريم/i.test(text)?"جمالك… بتفاصيل تستحق":/حقيبة|شنطة|حذاء|ملابس/i.test(text)?"أناقتك في كل تفصيلة":"اختيار يليق بك");
 return {product,headline,benefits:benefits.length?benefits:["تصميم يلفت الانتباه","تفاصيل تصنع الفرق"],action,raw:text};
}
function makeScenes(){
 const brief=analyzeBrief($("prompt").value);
 const photos=assets.filter(a=>a.type==="image");
 const count=$("kind").value==="ad"?1:Math.max(3,Math.min(8,Math.max(photos.length,brief.benefits.length+2)));
 scenes=Array.from({length:count},(_,i)=>({title:i===0?brief.headline:i===count-1?brief.action:brief.benefits[(i-1)%brief.benefits.length],product:brief.product,benefits:brief.benefits,asset:photos[i%Math.max(photos.length,1)]||null,sub:i===0?brief.product:i===count-1?"اطلبه اليوم":"اكتشف المميزات",action:brief.action,kind:$("kind").value}));
 sceneIndex=0;drawScene();$("sceneLabel").textContent=`المشهد 1 / ${scenes.length}`;setStatus("تم تحليل الوصف وبناء الإعلان");
 const summary=$("aiResult");if(summary)summary.innerHTML=`<b>فكرة الإعلان:</b> ${escapeHtml(brief.headline)}<br><b>المنتج:</b> ${escapeHtml(brief.product)}<br><b>نقاط البيع:</b> ${brief.benefits.map(escapeHtml).join(" • ")}<br><b>الدعوة:</b> ${escapeHtml(brief.action)}`;
 let name=brief.product.slice(0,42);projectNames.unshift(name);$("projectList").innerHTML=projectNames.map(x=>`<div>✦ ${escapeHtml(x)}</div>`).join("");try{localStorage.setItem("acs_projects",JSON.stringify(projectNames))}catch{}
}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function drawCover(img){const cw=canvas.width,ch=canvas.height,scale=Math.max(cw/img.width,ch/img.height),w=img.width*scale,h=img.height*scale;ctx.drawImage(img,(cw-w)/2,(ch-h)/2,w,h)}
function drawScene(){const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);let style=$("style").value;let grad=ctx.createLinearGradient(0,0,w,h);if(style==="luxury"){grad.addColorStop(0,"#100f17");grad.addColorStop(1,"#6a4b28")}else if(style==="soft"){grad.addColorStop(0,"#f5d9e5");grad.addColorStop(1,"#a77d9d")}else if(style==="bold"){grad.addColorStop(0,"#102d49");grad.addColorStop(1,"#8b315a")}else{grad.addColorStop(0,"#e7e8ec");grad.addColorStop(1,"#9ba3b4")}ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
const s=scenes[sceneIndex];if(s?.asset?.type==="image"){const img=new Image();img.onload=()=>{drawCover(img);overlay(s,style)};img.src=s.asset.url;return}overlay(s,style)}
function overlay(s,style){
 const w=canvas.width,h=canvas.height,light=style==="soft"||style==="minimal";
 const ink=light?"#251a28":"#fff",accent=light?"#69445f":"#f4d7a0";
 const pad=w*.085;
 ctx.fillStyle="rgba(8,8,14,.28)";ctx.fillRect(0,0,w,h);
 // Editorial ad layout: brand strip, headline, product focus, benefits and CTA.
 ctx.textAlign="center";ctx.direction="rtl";
 ctx.fillStyle=accent;ctx.font=`bold ${Math.round(w*.033)}px system-ui,Arial`;
 ctx.fillText("✦  إعلان خاص  ✦",w/2,h*.105);
 ctx.fillStyle=ink;ctx.font=`bold ${Math.round(w*.082)}px system-ui,Arial`;
 wrapText(s?.title||"فكرتك تستحق أن تُرى",w/2,h*.29,w-pad*2,Math.round(w*.105));
 ctx.fillStyle=accent;ctx.font=`bold ${Math.round(w*.047)}px system-ui,Arial`;
 ctx.fillText(s?.product||s?.sub||"منتجك المميز",w/2,h*.49);
 const items=s?.benefits||["جودة مميزة","تفاصيل تصنع الفرق"];
 ctx.font=`${Math.round(w*.034)}px system-ui,Arial`;ctx.fillStyle=ink;
 const visible=items.slice(0,3);visible.forEach((v,i)=>ctx.fillText("✓  "+v.slice(0,34),w/2,h*(.61+i*.055)));
 const bw=w*.58,bh=h*.075,bx=(w-bw)/2,by=h*.82;
 ctx.fillStyle=accent;ctx.beginPath();ctx.roundRect(bx,by,bw,bh,bh/2);ctx.fill();
 ctx.fillStyle="#201824";ctx.font=`bold ${Math.round(w*.039)}px system-ui,Arial`;
 ctx.fillText(s?.action||"اطلبه الآن",w/2,by+bh*.64);
 ctx.fillStyle=ink;ctx.font=`${Math.round(w*.026)}px system-ui,Arial`;ctx.fillText("YOUR BRAND",w/2,h*.94);
}
function wrapText(text,x,y,maxWidth,lineHeight){let lines=[],line="";for(const word of text.split(/\s+/)){let test=line?line+" "+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word}else line=test}if(line)lines.push(line);let start=y-(lines.length-1)*lineHeight/2;lines.forEach((l,i)=>ctx.fillText(l,canvas.width/2,start+i*lineHeight))}
$("makeBtn").onclick=()=>{makeScenes();if($("kind").value==="ad")setStatus("التصميم جاهز للمعاينة")};
$("prevScene").onclick=()=>{if(!scenes.length)return;sceneIndex=(sceneIndex-1+scenes.length)%scenes.length;drawScene();$("sceneLabel").textContent=`المشهد ${sceneIndex+1} / ${scenes.length}`};
$("nextScene").onclick=()=>{if(!scenes.length)return;sceneIndex=(sceneIndex+1)%scenes.length;drawScene();$("sceneLabel").textContent=`المشهد ${sceneIndex+1} / ${scenes.length}`};
$("exportImage").onclick=()=>{if(!scenes.length)makeScenes();canvas.toBlob(blob=>{let a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="creative-ad.png";a.click();URL.revokeObjectURL(a.href)},"image/png")};
$("exportVideo").onclick=async()=>{if(!scenes.length)makeScenes();if(!canvas.captureStream||!window.MediaRecorder){$("exportNote").textContent="متصفحك لا يدعم تسجيل الفيديو من Canvas. جرّب فتح التطبيق في Safari حديث.";return}const stream=canvas.captureStream(30);let mime=["video/mp4;codecs=h264","video/webm;codecs=vp9","video/webm"].find(x=>MediaRecorder.isTypeSupported(x));if(!mime){$("exportNote").textContent="تصدير الفيديو غير مدعوم في هذا المتصفح.";return}let rec;try{rec=new MediaRecorder(stream,{mimeType:mime})}catch(e){$("exportNote").textContent="تعذر بدء التصدير على هذا الجهاز.";return}let chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=()=>{const blob=new Blob(chunks,{type:mime}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="creative-video."+(mime.includes("mp4")?"mp4":"webm");a.click();setStatus("اكتمل التصدير");$("progressBar").style.width="100%";stream.getTracks().forEach(t=>t.stop())};let seconds=Number($("duration").value),per=seconds/scenes.length,elapsed=0;rec.start();setStatus("يتم إنتاج الفيديو…");$("progressBar").style.width="0%";let timer=setInterval(()=>{sceneIndex=(sceneIndex+1)%scenes.length;drawScene();elapsed+=per;$("sceneLabel").textContent=`المشهد ${sceneIndex+1} / ${scenes.length}`;$("progressBar").style.width=Math.min(100,elapsed/seconds*100)+"%";if(elapsed>=seconds){clearInterval(timer);rec.stop()}},per*1000)};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id===b.dataset.view))});
$("saveSettings").onclick=()=>{localStorage.setItem("acs_api_url",$("apiUrl").value);localStorage.setItem("acs_api_key",$("apiKey").value);setStatus("تم حفظ الإعدادات")};
$("apiUrl").value=localStorage.getItem("acs_api_url")||"";$("apiKey").value=localStorage.getItem("acs_api_key")||"";
projectNames=JSON.parse(localStorage.getItem("acs_projects")||"[]");if(projectNames.length)$("projectList").innerHTML=projectNames.map(x=>`<div>✦ ${escapeHtml(x)}</div>`).join("");
let installPrompt;$("installBtn").onclick=async()=>{if(installPrompt){installPrompt.prompt();installPrompt=null}else alert("على iPhone: افتح الموقع في Safari ثم اضغط مشاركة، وبعدها «إضافة إلى الشاشة الرئيسية».")};window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
resizeStage();