const $=id=>document.getElementById(id);
const canvas=$("stage"),ctx=canvas.getContext("2d");
let assets=[],scenes=[],sceneIndex=0,projectNames=[],playing=false,raf=0,phase=0,lastFrame=0,exporting=false;
let composedAd=null;const imageCache=new Map(),ratioSizes={portrait:[720,1280],square:[900,900],landscape:[1280,720]};
function setStatus(s){$("status").textContent=s}
function resizeStage(){const [w,h]=ratioSizes[$("ratio").value];canvas.width=w;canvas.height=h;drawScene()}
$("ratio").addEventListener("change",resizeStage);
$("media").addEventListener("change",e=>{assets=[];$("thumbs").innerHTML="";[...e.target.files].forEach(file=>{const url=URL.createObjectURL(file),item={file,url,type:file.type.startsWith("video")?"video":"image"};assets.push(item);const el=document.createElement(item.type==="video"?"video":"img");el.src=url;if(item.type==="video")el.muted=true;$("thumbs").append(el)});$("fileCount").textContent=assets.length?assets.length+" ملف":"لم تتم إضافة ملفات"});
function analyzeBrief(raw){const text=raw.trim()||"إعلان أنيق لمنتج مميز",parts=text.split(/[،,؛;.!؟\n]+/).map(x=>x.trim()).filter(Boolean),product=(parts.find(x=>x.length>2&&!/^(اعلان|إعلان|صمم|اصنع|اريد|أريد|منتج|فيديو|صورة)$/i.test(x))||"منتجك المميز").slice(0,54),benefits=parts.filter(x=>x!==product&&x.length>3).slice(0,3),action=/واتساب|whatsapp/i.test(text)?"تواصل معنا عبر واتساب":/خصم|تخفيض|عرض/i.test(text)?"استفد من العرض الآن":"اطلبه الآن",headline=/عطر|برفان|عطور/i.test(text)?"حضورك يبدأ من عطرك":/مكياج|جمال|بشرة|كريم/i.test(text)?"جمالك… بتفاصيل تستحق":/حقيبة|شنطة|حذاء|ملابس/i.test(text)?"أناقتك في كل تفصيلة":"اختيار يليق بك";return{product,headline,benefits:benefits.length?benefits:["جودة تليق بتوقعاتك","تفاصيل تصنع الفرق"],action,raw:text}}
function makeScenes(){const b=analyzeBrief($("prompt").value),photos=assets.filter(a=>a.type==="image"),count=$("kind").value==="ad"?1:Math.max(3,Math.min(8,Math.max(photos.length,b.benefits.length+2)));scenes=Array.from({length:count},(_,i)=>({title:i===0?b.headline:i===count-1?b.action:b.benefits[(i-1)%b.benefits.length],product:b.product,benefits:b.benefits,asset:photos[i%Math.max(photos.length,1)]||null,sub:i===0?b.product:i===count-1?"اطلبه اليوم":"اكتشف المميزات",action:b.action}));sceneIndex=0;phase=0;drawScene();$("sceneLabel").textContent="المشهد 1 / "+scenes.length;setStatus("تم بناء الإعلان");$("aiResult").innerHTML="<b>عنوان:</b> "+escapeHtml(b.headline)+"<br><b>المنتج:</b> "+escapeHtml(b.product)+"<br><b>المزايا:</b> "+b.benefits.map(escapeHtml).join(" • ")+"<br><b>الدعوة:</b> "+escapeHtml(b.action);projectNames.unshift(b.product.slice(0,42));$("projectList").innerHTML=projectNames.map(x=>"<div>✦ "+escapeHtml(x)+"</div>").join("");try{localStorage.setItem("acs_projects",JSON.stringify(projectNames))}catch{}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function getImage(asset){if(!asset)return null;if(!imageCache.has(asset.url)){const im=new Image();im.onload=()=>{if(scenes.length)drawScene(phase)};im.src=asset.url;imageCache.set(asset.url,im)}return imageCache.get(asset.url)}
function rounded(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function drawScene(t=phase){if(composedAd){drawAdComposition(composedAd.background,composedAd.product,composedAd.brief);return}const w=canvas.width,h=canvas.height,s=scenes[sceneIndex],style=$("style").value,light=style==="soft"||style==="minimal";let g=ctx.createLinearGradient(0,0,w,h);if(style==="luxury"){g.addColorStop(0,"#090b12");g.addColorStop(.55,"#25202a");g.addColorStop(1,"#74502e")}else if(style==="soft"){g.addColorStop(0,"#f6e5ed");g.addColorStop(1,"#98718d")}else if(style==="bold"){g.addColorStop(0,"#081c32");g.addColorStop(1,"#a02c58")}else{g.addColorStop(0,"#eef0f5");g.addColorStop(1,"#9ba7b7")}ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
if(s?.asset){const im=getImage(s.asset);if(im?.complete&&im.naturalWidth){const scale=Math.max(w/im.width,h/im.height)*(1.03+.055*(.5+.5*Math.sin(t*1.1))),iw=im.width*scale,ih=im.height*scale,pan=Math.sin(t*.55)*w*.025;ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();ctx.drawImage(im,(w-iw)/2+pan,(h-ih)/2,iw,ih);ctx.restore()}}
const overlay=ctx.createLinearGradient(0,0,w,h);overlay.addColorStop(0,"rgba(4,6,12,.12)");overlay.addColorStop(1,"rgba(4,6,12,.72)");ctx.fillStyle=overlay;ctx.fillRect(0,0,w,h);
const ink=light?"#fff":"#fff",accent=style==="luxury"?"#e9c98e":style==="soft"?"#ffe6f1":"#bce7ff",pad=w*.085;
ctx.save();ctx.globalAlpha=.13;for(let i=0;i<5;i++){const x=((i*197+t*34)%(w+180))-90,y=h*(.18+i*.15)+Math.sin(t+i)*24;ctx.strokeStyle=accent;ctx.lineWidth=Math.max(2,w*.004);ctx.beginPath();ctx.arc(x,y,w*(.10+i*.012),0,Math.PI*2);ctx.stroke()}ctx.restore();
ctx.textAlign="center";ctx.direction="rtl";ctx.fillStyle=accent;ctx.font="bold "+Math.round(w*.033)+"px system-ui,Arial";ctx.fillText("✦  مجموعة مختارة  ✦",w/2,h*.105);
ctx.fillStyle=ink;ctx.font="bold "+Math.round(w*.082)+"px system-ui,Arial";wrapText(s?.title||"فكرتك تستحق أن تُرى",w/2,h*.29,w-pad*2,Math.round(w*.105));
ctx.fillStyle=accent;ctx.font="bold "+Math.round(w*.047)+"px system-ui,Arial";ctx.fillText(s?.product||"منتجك المميز",w/2,h*.49);
ctx.font=Math.round(w*.034)+"px system-ui,Arial";ctx.fillStyle=ink;(s?.benefits||[]).slice(0,3).forEach((v,i)=>ctx.fillText("✧  "+v.slice(0,34),w/2,h*(.61+i*.055)));
const bw=w*.58,bh=h*.075,bx=(w-bw)/2,by=h*.82;ctx.save();ctx.shadowColor=accent;ctx.shadowBlur=18+8*Math.sin(t*2);ctx.fillStyle=accent;rounded(bx,by,bw,bh,bh/2);ctx.fill();ctx.restore();ctx.fillStyle="#201824";ctx.font="bold "+Math.round(w*.039)+"px system-ui,Arial";ctx.fillText(s?.action||"اطلبه الآن",w/2,by+bh*.64);
ctx.fillStyle=ink;ctx.font=Math.round(w*.026)+"px system-ui,Arial";ctx.fillText("YOUR BRAND",w/2,h*.94);
// Animated light sweep
ctx.save();ctx.globalAlpha=.13;ctx.translate(((t*130)%(w*1.7))-w*.35,0);ctx.rotate(-.24);const shine=ctx.createLinearGradient(-w*.12,0,w*.12,0);shine.addColorStop(0,"transparent");shine.addColorStop(.5,"#fff");shine.addColorStop(1,"transparent");ctx.fillStyle=shine;ctx.fillRect(-w*.12,0,w*.24,h);ctx.restore();
}
function wrapText(text,x,y,maxWidth,lineHeight){let lines=[],line="";for(const word of text.split(/\s+/)){let test=line?line+" "+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word}else line=test}if(line)lines.push(line);let start=y-(lines.length-1)*lineHeight/2;lines.forEach((l,i)=>ctx.fillText(l,x,start+i*lineHeight))}
function tick(now){if(!playing&&!exporting)return;if(!lastFrame)lastFrame=now;const dt=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;phase+=dt;drawScene(phase);raf=requestAnimationFrame(tick)}
function play(){if(playing){playing=false;cancelAnimationFrame(raf);$("playBtn").textContent="▶ تشغيل الحركة";setStatus("المعاينة متوقفة")}else{playing=true;lastFrame=0;$("playBtn").textContent="Ⅱ إيقاف الحركة";setStatus("المعاينة تتحرك");raf=requestAnimationFrame(tick)}}
$("makeBtn").onclick=()=>{makeScenes();$("playBtn").textContent="Ⅱ إيقاف الحركة";if(!playing)play()};
$("playBtn").onclick=play;
function goScene(n){if(!scenes.length)return;sceneIndex=(n+scenes.length)%scenes.length;phase=0;drawScene();$("sceneLabel").textContent="المشهد "+(sceneIndex+1)+" / "+scenes.length}
$("prevScene").onclick=()=>goScene(sceneIndex-1);$("nextScene").onclick=()=>goScene(sceneIndex+1);
$("exportImage").onclick=()=>{if(!scenes.length)makeScenes();drawScene(phase);canvas.toBlob(blob=>{if(!blob)return;const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="creative-ad.png";a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)},"image/png")};
$("exportVideo").onclick=async()=>{if(!scenes.length)makeScenes();if(!canvas.captureStream||!window.MediaRecorder){$("exportNote").textContent="تسجيل الفيديو غير مدعوم في هذا المتصفح. جرّب Safari حديثاً.";return}const stream=canvas.captureStream(30),mime=["video/mp4;codecs=h264","video/mp4","video/webm;codecs=vp9","video/webm"].find(x=>MediaRecorder.isTypeSupported(x));if(!mime){$("exportNote").textContent="هذا المتصفح لا يوفّر ترميز فيديو متاحاً للتصدير.";return}let rec;try{rec=new MediaRecorder(stream,{mimeType:mime})}catch(e){$("exportNote").textContent="تعذر تشغيل مسجل الفيديو على هذا الجهاز.";return}const chunks=[],duration=Number($("duration").value),total=scenes.length;let elapsed=0,sceneElapsed=0;rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=()=>{const blob=new Blob(chunks,{type:mime}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="creative-motion-ad."+(mime.includes("mp4")?"mp4":"webm");a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);stream.getTracks().forEach(x=>x.stop());exporting=false;setStatus("اكتمل التصدير");$("progressBar").style.width="100%";if(!playing)cancelAnimationFrame(raf)};rec.start(250);exporting=true;setStatus("يتم تسجيل الحركة…");$("progressBar").style.width="0%";const per=duration/total;function frame(now){if(!lastFrame)lastFrame=now;const dt=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;elapsed+=dt;sceneElapsed+=dt;phase+=dt;if(sceneElapsed>=per&&sceneIndex<total-1){sceneIndex++;sceneElapsed=0;$("sceneLabel").textContent="المشهد "+(sceneIndex+1)+" / "+total}drawScene(phase);$("progressBar").style.width=Math.min(100,elapsed/duration*100)+"%";if(elapsed<duration&&exporting)raf=requestAnimationFrame(frame);else if(exporting)rec.stop()}lastFrame=0;raf=requestAnimationFrame(frame)};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id===b.dataset.view))});
$("saveSettings").onclick=()=>{localStorage.setItem("acs_api_url",$("apiUrl").value);localStorage.setItem("acs_api_key",$("apiKey").value);setStatus("تم حفظ الإعدادات")};
$("apiUrl").value=localStorage.getItem("acs_api_url")||"";$("apiKey").value=localStorage.getItem("acs_api_key")||"";projectNames=JSON.parse(localStorage.getItem("acs_projects")||"[]");if(projectNames.length)$("projectList").innerHTML=projectNames.map(x=>"<div>✦ "+escapeHtml(x)+"</div>").join("");
let installPrompt;$("installBtn").onclick=async()=>{if(installPrompt){installPrompt.prompt();installPrompt=null}else alert("على iPhone: افتح الموقع في Safari ثم مشاركة ثم إضافة إلى الشاشة الرئيسية.")};window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e});if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));resizeStage();

/* AI-backed ad composition: generate a new art-directed background, then compose the user's real product photo into a designed campaign. */
let lastAIGeneration=0;
function loadImage(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error("تعذر تحميل الصورة الناتجة."));im.src=src})}
function coverImage(target,im,w,h){const scale=Math.max(w/im.width,h/im.height),iw=im.width*scale,ih=im.height*scale;target.drawImage(im,(w-iw)/2,(h-ih)/2,iw,ih)}
function fitImage(target,im,x,y,w,h){const scale=Math.min(w/im.width,h/im.height),iw=im.width*scale,ih=im.height*scale;target.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih)}
function drawAdComposition(background,product,brief){
 const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
 if(background)coverImage(ctx,background,w,h);else{const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,"#151323");g.addColorStop(1,"#704b55");ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
 const shade=ctx.createLinearGradient(0,0,0,h);shade.addColorStop(0,"rgba(5,7,14,.24)");shade.addColorStop(.45,"rgba(5,7,14,.08)");shade.addColorStop(1,"rgba(5,7,14,.82)");ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
 const accent=$("style").value==="luxury"?"#e9c98e":$("style").value==="soft"?"#ffd8e9":$("style").value==="bold"?"#a9e8ff":"#ffffff";
 ctx.save();ctx.strokeStyle=accent;ctx.globalAlpha=.65;ctx.lineWidth=Math.max(2,w*.003);ctx.beginPath();ctx.roundRect(w*.07,h*.055,w*.86,h*.89,w*.035);ctx.stroke();ctx.restore();
 ctx.textAlign="center";ctx.direction="rtl";ctx.fillStyle=accent;ctx.font="bold "+Math.round(w*.032)+"px system-ui,Arial";ctx.fillText("✦  حملة إعلانية خاصة  ✦",w/2,h*.115);
 ctx.fillStyle="#fff";ctx.font="bold "+Math.round(w*.075)+"px system-ui,Arial";wrapText(brief.headline,w/2,h*.235,w*.78,Math.round(w*.09));
 const cardX=w*.13,cardY=h*.32,cardW=w*.74,cardH=h*.37;
 ctx.save();ctx.shadowColor="#000";ctx.shadowBlur=w*.055;ctx.fillStyle="rgba(255,255,255,.94)";rounded(cardX,cardY,cardW,cardH,w*.035);ctx.fill();ctx.restore();
 if(product){ctx.save();ctx.beginPath();rounded(cardX+w*.025,cardY+w*.025,cardW-w*.05,cardH-w*.05,w*.025);ctx.clip();fitImage(ctx,product,cardX+w*.045,cardY+w*.035,cardW-w*.09,cardH-w*.07);ctx.restore()}
 else if(background){fitImage(ctx,background,cardX+w*.05,cardY+w*.04,cardW-w*.1,cardH-w*.08)}
 ctx.fillStyle="#fff";ctx.font="bold "+Math.round(w*.046)+"px system-ui,Arial";wrapText(brief.product,w/2,h*.755,w*.78,Math.round(w*.055));
 ctx.fillStyle=accent;ctx.font="bold "+Math.round(w*.029)+"px system-ui,Arial";
 const details=brief.benefits.slice(0,2);details.forEach((v,i)=>ctx.fillText("✧  "+v.slice(0,42),w/2,h*(.805+i*.043)));
 const bw=w*.56,bh=h*.065,bx=(w-bw)/2,by=h*.89;ctx.fillStyle=accent;rounded(bx,by,bw,bh,bh/2);ctx.fill();ctx.fillStyle="#19151d";ctx.font="bold "+Math.round(w*.034)+"px system-ui,Arial";ctx.fillText(brief.action,w/2,by+bh*.65);
}
async function generateRealAd(){
 const raw=$("prompt").value.trim();if(!raw){$("generationStatus").textContent="اكتب وصف المنتج والإعلان أولاً.";return}
 const productAsset=assets.find(a=>a.type==="image"&&!a.generated);
 if(!productAsset){$("generationStatus").textContent="أضف صورة المنتج الأصلية أولاً؛ لن أستبدلها بصورة منتج متخيلة.";return}
 const wait=45000-(Date.now()-lastAIGeneration);if(wait>0){$("generationStatus").textContent="انتظر "+Math.ceil(wait/1000)+" ثانية قبل طلب التوليد التالي.";return}
 const btn=$("generateVisual"),mainBtn=$("makeBtn");btn.disabled=true;mainBtn.disabled=true;btn.textContent="جارٍ إنشاء الإعلان بصرياً…";setStatus("توليد الخلفية الإعلانية");
 try{
  const brief=analyzeBrief(raw),[width,height]=ratioSizes[$("ratio").value];
  const art="Create a premium photorealistic advertising campaign BACKGROUND ONLY for this product category and campaign brief: "+raw+". Art direction: "+$("style").value+", professional commercial studio, dramatic controlled lighting, elegant material textures, sophisticated depth, tasteful props related to product, balanced composition with central clean visual space. No product object, no text, no letters, no logo, no watermark, no typography. This is a background plate for a real product photo to be composited later.";
  const url="https://image.pollinations.ai/prompt/"+encodeURIComponent(art)+"?width="+Math.min(width,1024)+"&height="+Math.min(height,1024)+"&nologo=true&seed="+Math.floor(Math.random()*1000000);
  const response=await fetch(url,{mode:"cors",cache:"no-store"});if(!response.ok)throw new Error("محرك الصور أعاد HTTP "+response.status);
  const blob=await response.blob();if(!blob.type.startsWith("image/"))throw new Error("محرك الصور لم يُرجع صورة صالحة.");
  const bgUrl=URL.createObjectURL(blob),bg=await loadImage(bgUrl),product=await loadImage(productAsset.url);
  composedAd={background:bg,product,brief};drawAdComposition(bg,product,brief);
  scenes=[{title:brief.headline,product:brief.product,benefits:brief.benefits,asset:null,sub:"إعلان بصري مركّب",action:brief.action}];sceneIndex=0;phase=0;
  $("sceneLabel").textContent="المشهد 1 / 1";$("aiResult").innerHTML="<b>تم إنشاء تصميم إعلاني بصري جديد.</b><br><b>المنتج:</b> "+escapeHtml(brief.product)+"<br><b>التكوين:</b> خلفية مولّدة + صورة منتجك الأصلية + عناصر الحملة.";
  projectNames.unshift(brief.product.slice(0,42));$("projectList").innerHTML=projectNames.map(x=>"<div>✦ "+escapeHtml(x)+"</div>").join("");try{localStorage.setItem("acs_projects",JSON.stringify(projectNames))}catch{}
  lastAIGeneration=Date.now();setStatus("الإعلان جاهز");$("generationStatus").textContent="اكتمل إنشاء الإعلان: خلفية إعلانية جديدة وصورة منتجك الأصلية داخل تكوين بصري. صدّر PNG لمعاينة النتيجة.";URL.revokeObjectURL(bgUrl);
 }catch(err){$("generationStatus").textContent="فشل إنشاء الإعلان البصري: "+err.message+" لم يتم اعتبار النص وحده إعلاناً.";setStatus("فشل التوليد")}
 finally{btn.disabled=false;mainBtn.disabled=false;btn.textContent="✧ ولّد صورة المنتج بالذكاء الاصطناعي"}
}
$("makeBtn").onclick=generateRealAd;
$("generateVisual").onclick=generateRealAd;
