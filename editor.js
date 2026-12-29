/* Open-source ad composition engine: Fabric.js + GSAP.
   All composition and motion run in the browser; no paid API or server key. */
(()=>{
 const $=id=>document.getElementById(id);
 const loadScript=(src)=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s)});
 let cv=null,objects={},photoUrl=null,raf=0,recording=false; const motionMap=new WeakMap();
 const state={duration:8,format:'portrait',preset:'product'};
 const status=t=>{const n=$('proStatus');if(n)n.textContent=t};
 async function init(){
  try{
   await loadScript('https://cdnjs.cloudflare.com/ajax/libs/fabric.js/5.3.1/fabric.min.js');
   await loadScript('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/gsap.min.js');
   if(!window.fabric||!window.gsap)throw Error('تعذر تحميل مكتبات التحرير المفتوحة المصدر');
   cv=new fabric.Canvas('proCanvas',{preserveObjectStacking:true,selection:true,backgroundColor:'#11131b',enableRetinaScaling:true});
   cv.setDimensions({width:720,height:1280});
   build();
   $('proFormat').onchange=()=>{state.format=$('proFormat').value;const d={portrait:[720,1280],square:[900,900],landscape:[1280,720]}[state.format];cv.setDimensions({width:d[0],height:d[1]});build()};
   $('proPreset').onchange=()=>state.preset=$('proPreset').value;
   $('proDuration').onchange=()=>state.duration=Number($('proDuration').value);
   $('proAddTitle').onclick=addTitle;
   $('proAddText').onclick=addText;
   $('proAddShape').onclick=addShape;
   $('proDelete').onclick=()=>{const o=cv.getActiveObject();if(o){cv.remove(o);cv.requestRenderAll()}};
   $('proPhoto').onchange=e=>{const f=e.target.files[0];if(f){photoUrl=URL.createObjectURL(f);addPhoto(photoUrl)}};
   $('proAnimate').onclick=animatePreview;
   $('proStop').onclick=()=>{gsap.globalTimeline.pause();status('تم إيقاف الحركة')};
   $('proPng').onclick=exportPng;
   $('proVideo').onclick=exportVideo;
   cv.on('selection:created',syncMotion);cv.on('selection:updated',syncMotion);cv.on('selection:cleared',()=>{$('motionStatus').textContent='لم يتم تحديد عنصر'});
   $('motionApply').onclick=applyMotion;
   $('motionClear').onclick=()=>{const o=cv.getActiveObject();if(o){motionMap.delete(o);$('motionStatus').textContent='تمت إزالة حركة العنصر'}};
   status('محرر الطبقات جاهز');
  }catch(e){status('تعذر تشغيل المحرر: '+e.message)}
 }
 function add(o){cv.add(o);cv.setActiveObject(o);cv.requestRenderAll();return o}
 function build(){
  if(!cv)return;cv.clear();objects={};
  const w=cv.getWidth(),h=cv.getHeight();
  cv.setBackgroundColor('#11131b',cv.renderAll.bind(cv));
  add(new fabric.Rect({left:0,top:0,width:w,height:h,fill:new fabric.Gradient({type:'linear',gradientUnits:'pixels',coords:{x1:0,y1:0,x2:w,y2:h},colorStops:[{offset:0,color:'#101522'},{offset:.55,color:'#282039'},{offset:1,color:'#754c36}] }),selectable:false,evented:false}));
  objects.glow=add(new fabric.Circle({left:w*.58,top:h*.19,radius:w*.25,fill:'rgba(225,190,130,.14)',selectable:false,evented:false}));
  objects.kicker=add(new fabric.Textbox('اختيارك الأجمل يبدأ من هنا',{left:w*.1,top:h*.09,width:w*.8,fontSize:w*.034,fontFamily:'Arial',fill:'#e8c991',textAlign:'center',fontWeight:'bold',selectable:true}));
  objects.title=add(new fabric.Textbox('منتج يستحق الظهور',{left:w*.09,top:h*.2,width:w*.82,fontSize:w*.09,fontFamily:'Arial',fill:'#ffffff',fontWeight:'bold',textAlign:'center',lineHeight:1.2}));
  objects.subtitle=add(new fabric.Textbox('تفاصيل استثنائية • جودة • أناقة',{left:w*.12,top:h*.34,width:w*.76,fontSize:w*.035,fontFamily:'Arial',fill:'#f4e9dc',textAlign:'center'}));
  objects.photo=null;
  objects.cta=add(new fabric.Rect({left:w*.2,top:h*.81,width:w*.6,height:h*.065,rx:30,ry:30,fill:'#e8c991'}));
  objects.ctaText=add(new fabric.Textbox('اطلبه الآن',{left:w*.2,top:h*.824,width:w*.6,fontSize:w*.04,fontFamily:'Arial',fill:'#201923',fontWeight:'bold',textAlign:'center'}));
  objects.brand=add(new fabric.Textbox('اسم علامتك التجارية',{left:w*.1,top:h*.93,width:w*.8,fontSize:w*.028,fontFamily:'Arial',fill:'#ffffff',textAlign:'center'}));
  cv.requestRenderAll();
 }
 function addTitle(){const w=cv.getWidth();add(new fabric.Textbox('عنوان جديد',{left:w*.12,top:cv.getHeight()*.46,width:w*.76,fontSize:42,fill:'#fff',fontFamily:'Arial',fontWeight:'bold',textAlign:'center'}))}
 function addText(){add(new fabric.Textbox('اكتب النص هنا',{left:50,top:cv.getHeight()*.58,width:cv.getWidth()-100,fontSize:26,fill:'#fff',fontFamily:'Arial',textAlign:'center'}))}
 function addShape(){const w=cv.getWidth();add(new fabric.Circle({left:w*.4,top:cv.getHeight()*.52,radius:55,fill:'rgba(235,198,139,.7)',stroke:'#fff',strokeWidth:2}))}
 function addPhoto(url){fabric.Image.fromURL(url,img=>{const w=cv.getWidth(),h=cv.getHeight(),maxW=w*.72,maxH=h*.36,scale=Math.min(maxW/img.width,maxH/img.height);img.set({left:(w-img.width*scale)/2,top:h*.42,scaleX:scale,scaleY:scale,cornerStyle:'circle',transparentCorners:false});if(objects.photo)cv.remove(objects.photo);objects.photo=add(img);cv.sendToBack(objects.photo);const bg=cv.getObjects()[0];cv.sendToBack(bg);cv.requestRenderAll()},{crossOrigin:'anonymous'})}
 function syncMotion(){$('motionStatus').textContent=cv.getActiveObject()?'العنصر المحدد جاهز للحركة':'لم يتم تحديد عنصر'}
 function applyMotion(){const o=cv.getActiveObject();if(!o){$('motionStatus').textContent='حدّد عنصراً أولاً';return}motionMap.set(o,{type:$('motionType').value,duration:Math.max(.2,Number($('motionDuration').value)||1.2),delay:Math.max(0,Number($('motionDelay').value)||0),repeat:Number($('motionRepeat').value)});$('motionStatus').textContent='تم تطبيق الحركة على العنصر المحدد'}
 function animatePreview(){if(!cv)return;gsap.globalTimeline.clear();const w=cv.getWidth(),h=cv.getHeight(),t=state.preset;const title=objects.title,photo=objects.photo,cta=objects.cta,ctaText=objects.ctaText;
  const tl=gsap.timeline({repeat:0,onComplete:()=>status('انتهت معاينة الحركة')});
  if(title){title.set({opacity:0,top:h*.13});tl.to(title,{opacity:1,top:h*.2,duration:.85,ease:'back.out(1.5)'},0)}
  if(photo){photo.set({opacity:0,scaleX:photo.scaleX*.78,scaleY:photo.scaleY*.78,angle:t==='spin'?-10:0});tl.to(photo,{opacity:1,scaleX:photo.scaleX/(.78),scaleY:photo.scaleY/(.78),angle:0,duration:1.25,ease:'power3.out'},.25)}
  if(cta&&ctaText){[cta,ctaText].forEach(o=>o.set({opacity:0,top:o.top+28}));tl.to([cta,ctaText],{opacity:1,top:'-=28',duration:.65,stagger:.08,ease:'back.out(1.8)'},1)}
  tl.to(objects.glow,{angle:360,duration:state.duration,ease:'none'},0);
  cv.getObjects().forEach(o=>{const m=motionMap.get(o);if(!m||o===cv.getObjects()[0]||o===objects.glow)return;const b={left:o.left,top:o.top,scaleX:o.scaleX,scaleY:o.scaleY,angle:o.angle,opacity:o.opacity};const from={},to={duration:m.duration,delay:m.delay,repeat:m.repeat,yoyo:m.repeat!==0,ease:'power2.out'};
   if(m.type==='fade'){from.opacity=0;to.opacity=b.opacity}if(m.type==='slideUp'){from.top=b.top+100;to.top=b.top}if(m.type==='slideLeft'){from.left=b.left+120;to.left=b.left}if(m.type==='zoom'){from.scaleX=b.scaleX*.25;from.scaleY=b.scaleY*.25;to.scaleX=b.scaleX;to.scaleY=b.scaleY}if(m.type==='rotate'){from.angle=b.angle-180;to.angle=b.angle}if(m.type==='bounce'){from.top=b.top+90;to.top=b.top;to.ease='bounce.out'}if(m.type==='float'){from.top=b.top-18;to.top=b.top+18;to.yoyo=true;to.repeat=-1}if(m.type==='pulse'){from.scaleX=b.scaleX*.94;from.scaleY=b.scaleY*.94;to.scaleX=b.scaleX*1.06;to.scaleY=b.scaleY*1.06;to.yoyo=true;to.repeat=-1}Object.assign(o,from);tl.to(o,to,m.delay);
  });
  tl.eventCallback('onUpdate',()=>cv.requestRenderAll());tl.eventCallback('onComplete',()=>{cv.requestRenderAll();status('اكتملت المعاينة')});status('يتم تشغيل الحركة');return tl;
 }
 function exportPng(){const url=cv.toDataURL({format:'png',multiplier:1});download(url,'creative-layered-ad.png')}
 function download(url,name){const a=document.createElement('a');a.href=url;a.download=name;a.click()}
 async function exportVideo(){if(recording)return;if(!cv.lowerCanvasEl.captureStream||!window.MediaRecorder){status('تسجيل الفيديو غير مدعوم بهذا المتصفح');return}
  const stream=cv.lowerCanvasEl.captureStream(30),mime=['video/mp4;codecs=h264','video/mp4','video/webm;codecs=vp9','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));
  if(!mime){status('لا يوجد ترميز فيديو مدعوم');return}
  const rec=new MediaRecorder(stream,{mimeType:mime}),chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onstop=()=>{const blob=new Blob(chunks,{type:mime}),url=URL.createObjectURL(blob);download(url,'professional-ad.'+(mime.includes('mp4')?'mp4':'webm'));setTimeout(()=>URL.revokeObjectURL(url),12000);stream.getTracks().forEach(t=>t.stop());recording=false;status('تم تصدير الفيديو')};
  const tl=animatePreview();recording=true;rec.start(250);status('يتم تسجيل الإعلان المتحرك');setTimeout(()=>{if(recording){rec.stop();tl.kill()}},state.duration*1000+1200);
 }
 window.addEventListener('DOMContentLoaded',init);
})();
