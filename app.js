const $=id=>document.getElementById(id);
const canvas=$("stage"),ctx=canvas.getContext("2d");
let assets=[],scenes=[],sceneIndex=0,projectNames=[],playing=false,raf=0,phase=0,lastFrame=0,exporting=false;
const imageCache=new Map(),ratioSizes={portrait:[720,1280],square:[900,900],landscape:[1280,720]};
function setStatus(s){$("status").textContent=s}
function resizeStage(){const [w,h]=ratioSizes[$("ratio").value];canvas.width=w;canvas.height=h;drawScene()}
$("ratio").addEventListener("change",resizeStage);
$("media").addEventListener("change",e=>{assets=[];$("thumbs").innerHTML="";[...e.target.files].forEach(file=>{const url=URL.createObjectURL(file),item={file,url,type:file.type.startsWith("video")?"video":"image"};assets.push(item);const el=document.createElement(item.type==="video"?"video":"img");el.src=url;if(item.type==="video")el.muted=true;$("thumbs").append(el)});$("fileCount").textContent=assets.length?assets.length+" ملف":"لم تتم إضافة ملفات"});
function analyzeBrief(raw){const text=raw.trim()||"إعلان أنيق لمنتج مميز",parts=text.split(/[،,؛;.!؟\n]+/).map(x=>x.trim()).filter(Boolean),product=(parts.find(x=>x.length>2&&!/^(اعلان|إعلان|صمم|اصنع|اريد|أريد|منتج|فيديو|صورة)$/i.test(x))||"منتجك المميز").slice(0,54),benefits=parts.filter(x=>x!==product&&x.length>3).slice(0,3),action=/واتساب|whatsapp/i.test(text)?"تواصل معنا عبر واتساب":/خصم|تخفيض|عرض/i.test(text)?"استفد من العرض الآن":"اطلبه الآن",headline=/عطر|برفان|عطور/i.test(text)?"حضورك يبدأ من عطرك":/مكياج|جمال|بشرة|كريم/i.test(text)?"جمالك… بتفاصيل تستحق":/حقيبة|شنطة|حذاء|ملابس/i.test(text)?"أناقتك في كل تفصيلة":"اختيار يليق بك";return{product,headline,benefits:benefits.length?benefits:["جودة تليق بتوقعاتك","تفاصيل تصنع الفرق"],action,raw:text}}
function makeScenes(){const b=analyzeBrief($("prompt").value),photos=assets.filter(a=>a.type==="image"),count=$("kind").value==="ad"?1:Math.max(3,Math.min(8,Math.max(photos.length,b.benefits.length+2)));scenes=Array.from({length:count},(_,i)=>({title:i===0?b.headline:i===count-1?b.action:b.benefits[(i-1)%b.benefits.length],product:b.product,benefits:b.benefits,asset:photos[i%Math.max(photos.length,1)]||null,sub:i===0?b.product:i===count-1?"اطلبه اليوم":"اكتشف المميزات",action:b.action}));sceneIndex=0;phase=0;drawScene();$("sceneLabel").textContent="المشهد 1 / "+scenes.length;setStatus("تم بناء الإعلان");$("aiResult").innerHTML="<b>عنوان:</b> "+escapeHtml(b.headline)+"<br><b>المنتج:</b> "+escapeHtml(b.product)+"<br><b>المزايا:</b> "+b.benefits.map(escapeHtml).join(" • ")+"<br><b>الدعوة:</b> "+escapeHtml(b.action);projectNames.unshift(b.product.slice(0,42));$("projectList").innerHTML=projectNames.map(x=>"<div>✦ "+escapeHtml(x)+"</div>").join("");try{localStorage.setItem("acs_projects",JSON.stringify(projectNames))}catch{}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function getImage(asset){if(!asset)return null;if(!imageCache.has(asset.url)){const im=new Image();im.onload=()=>{if(scenes.length)drawScene(phase)};im.src=asset.url;imageCache.set(asset.url,im)}return imageCache.get(asset.url)}
function rounded(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function drawScene(t=phase){const w=canvas.width,h=canvas.height,s=scenes[sceneIndex],style=$("style").value,light=style==="soft"||style==="minimal";let g=ctx.createLinearGradient(0,0,w,h);if(style==="luxury"){g.addColorStop(0,"#090b12");g.addColorStop(.55,"#25202a");g.addColorStop(1,"#74502e")}else if(style==="soft"){g.addColorStop(0,"#f6e5ed");g.addColorStop(1,"#98718d")}else if(style==="bold"){g.addColorStop(0,"#081c32");g.addColorStop(1,"#a02c58")}else{g.addColorStop(0,"#eef0f5");g.addColorStop(1,"#9ba7b7")}ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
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

/* Prompt-to-image generation via the provider's documented anonymous free endpoint.
   Provider documentation states one image per 45 seconds per IP. */
let lastAIGeneration=0;
$("generateVisual").onclick=async()=>{
 const raw=$("prompt").value.trim();
 if(!raw){$("generationStatus").textContent="اكتب وصف المنتج أولاً.";return}
 const wait=45000-(Date.now()-lastAIGeneration);
 if(wait>0){$("generationStatus").textContent="انتظر "+Math.ceil(wait/1000)+" ثانية قبل طلب صورة مجانية أخرى.";return}
 const btn=$("generateVisual");btn.disabled=true;btn.textContent="جارٍ توليد الصورة…";
 $("generationStatus").textContent="يتم إرسال وصفك إلى محرك توليد الصور؛ قد يستغرق ذلك بعض الوقت.";
 try{
  const brief=analyzeBrief(raw),[width,height]=ratioSizes[$("ratio").value];
  const visualPrompt="Create a premium commercial product advertising photograph, photorealistic studio product photography. Product and concept: "+raw+". Product: "+brief.product+". Art direction: "+$("style").value+" elegant professional campaign, sophisticated lighting, realistic materials, beautiful composition, clean negative space reserved for Arabic typography, high detail. Do not render any text, letters, logos, watermark, labels or typography. Create an actual photographic visual, not a poster mockup.";
  const url="https://image.pollinations.ai/prompt/"+encodeURIComponent(visualPrompt)+"?width="+Math.min(width,768)+"&height="+Math.min(height,768)+"&nologo=true";
  const response=await fetch(url,{mode:"cors",cache:"no-store"});
  if(!response.ok)throw new Error(response.status===402||response.status===429?"وصلت إلى حد الاستخدام المجاني؛ انتظر ثم حاول مجدداً.":"تعذر توليد الصورة (HTTP "+response.status+").");
  const blob=await response.blob();
  if(!blob.type.startsWith("image/"))throw new Error("الخدمة لم تُرجع ملف صورة صالحاً.");
  const objectUrl=URL.createObjectURL(blob);
  assets=assets.filter(x=>!x.generated);
  assets.unshift({file:new File([blob],"ai-generated-product.png",{type:blob.type}),url:objectUrl,type:"image",generated:true});
  const thumb=document.createElement("img");thumb.src=objectUrl;thumb.alt="صورة مولدة بالذكاء الاصطناعي";$("thumbs").prepend(thumb);
  $("fileCount").textContent=assets.length+" ملف";lastAIGeneration=Date.now();makeScenes();
  $("generationStatus").textContent="نجح توليد صورة جديدة من وصفك وإضافتها إلى الإعلان. يمكنك الآن تصدير PNG أو فيديو متحرك.";
 }catch(err){$("generationStatus").textContent="لم يكتمل التوليد: "+err.message+" إذا ظهر خطأ اتصال فقد تكون الخدمة أو سياسة المتصفح تمنع الطلب."}
 finally{btn.disabled=false;btn.textContent="✧ ولّد صورة المنتج بالذكاء الاصطناعي"}
};
