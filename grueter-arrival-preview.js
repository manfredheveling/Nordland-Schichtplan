(()=>{"use strict";
const key="nordland-food-v1", rotation="grueter-arrival-last";
const normalize=s=>String(s||"").normalize("NFKC").trim().toLowerCase();
const loadImage=src=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src;});
async function prepare(){
const state=JSON.parse(localStorage.getItem(key)||"{}");
const orders=(state.orders||[]).filter(o=>o.name&&!/^(manfred|manni)\b/i.test(o.name)&&o.items?.some(i=>Number(i.qty)>0));
if(!orders.length)throw Error("Keine geeignete Bestellung vorhanden.");
const last=localStorage.getItem(rotation);const order=orders.find(o=>o.name!==last)||orders[0];
const response=await fetch("grueter-artikelbild-zuordnung.json");if(!response.ok)throw Error("Bildzuordnung nicht verfügbar.");
const map=new Map((await response.json()).items.map(i=>[normalize(i.name),i]));
const lines=order.items.filter(i=>Number(i.qty)>0);
const parts=[];for(const line of lines){const entry=map.get(normalize(line.name));if(!entry?.components?.length||entry.note||order.note?.trim())throw Error("Bild muss wegen fehlender Zuordnung oder Sonderwunsch geprüft werden: "+line.name);for(const file of entry.components)parts.push({file,qty:line.qty});}
if(!parts.length)throw Error("Keine Bilder vorhanden.");
const imgs=await Promise.all(parts.map(p=>loadImage("grueter-bilder/"+encodeURIComponent(p.file))));
const c=document.createElement("canvas");c.width=1080;c.height=1350;const g=c.getContext("2d");g.fillStyle="#f5eee2";g.fillRect(0,0,c.width,c.height);g.fillStyle="#24352b";g.textAlign="center";g.font="bold 54px sans-serif";g.fillText("ESSEN IST GLEICH DA!",540,90);g.font="36px sans-serif";g.fillText("Heute auf dem Teller: "+order.name.split(" ")[0],540,150);
const cols=Math.min(3,Math.ceil(Math.sqrt(imgs.length))),rows=Math.ceil(imgs.length/cols),w=940/cols,h=850/rows;imgs.forEach((im,i)=>{const x=70+(i%cols)*w,y=200+Math.floor(i/cols)*h;const scale=Math.min((w-16)/im.width,(h-40)/im.height);g.drawImage(im,x+(w-im.width*scale)/2,y,im.width*scale,im.height*scale);g.fillStyle="#24352b";g.font="bold 26px sans-serif";g.fillText(parts[i].qty+" ×",x+w/2,y+h-8);});g.font="bold 42px sans-serif";g.fillText("Guten Appetit, Kollegen!",540,1180);g.font="28px sans-serif";g.fillText("In wenigen Minuten im Pausenraum",540,1240);
const blob=await new Promise(r=>c.toBlob(r,"image/png"));if(!blob)throw Error("Bild konnte nicht erstellt werden.");return {file:new File([blob],"essenslieferung.png",{type:"image/png"}),name:order.name,text:"🚗 Futteralarm! Das Essen kommt gerade an. "+order.name.split(" ")[0]+"s Bestellung gibt heute den Vorgeschmack. In wenigen Minuten im Pausenraum abholbereit. Guten Appetit, Kollegen! 😋"};
}
async function open(){try{const p=await prepare();const d=document.createElement("dialog");const im=document.createElement("img");const url=URL.createObjectURL(p.file);im.src=url;im.style.cssText="width:100%;max-height:55vh;object-fit:contain";const t=document.createElement("p");t.textContent=p.text;const share=document.createElement("button");share.textContent="Bild und Text teilen";share.onclick=async()=>{try{if(!navigator.canShare?.({files:[p.file]}))throw Error("Dateifreigabe nicht unterstützt. Bitte Bild speichern und Text manuell teilen.");await navigator.share({files:[p.file],text:p.text});localStorage.setItem(rotation,p.name);}catch(e){if(e.name!=="AbortError")alert(e.message);}};const save=document.createElement("a");save.href=url;save.download=p.file.name;save.textContent="Bild speichern";const copy=document.createElement("button");copy.textContent="Text kopieren";copy.onclick=()=>navigator.clipboard.writeText(p.text);const close=document.createElement("button");close.textContent="Schließen";close.onclick=()=>d.close();d.append(im,t,share,save,copy,close);d.addEventListener("close",()=>{URL.revokeObjectURL(url);d.remove();});document.body.append(d);d.showModal();}catch(e){alert(e.message);}}
window.grueterArrivalPreview=open;
})();