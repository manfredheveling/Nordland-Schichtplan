(()=>{'use strict';
const KEY='nordland-stoerungen-v1',MUTE='nordland-stoerungen-pause';
const machines=['UGS 2','UGS 3','GS 1','So 6',...Array.from({length:29},(_,i)=>'FTS '+(i+1)),...Array.from({length:18},(_,i)=>'Tor '+(i+209))];
const get=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return []}};
const save=x=>localStorage.setItem(KEY,JSON.stringify(x));
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const style=document.createElement('style');style.textContent='#nl-fault-open{position:fixed;right:14px;bottom:75px;z-index:9000;background:#173b63;color:white;border-radius:12px;padding:12px}#nl-fault-panel{position:fixed;inset:0;z-index:9001;background:#111923ed;color:white;overflow:auto;padding:20px}#nl-fault-panel .nl-inner{max-width:650px;margin:auto}#nl-fault-panel button,#nl-fault-panel select,#nl-fault-panel textarea{font:inherit;padding:9px;margin:5px 4px 5px 0}#nl-fault-panel textarea{width:100%;min-height:75px}#nl-fault-panel article{border:1px solid #778899;border-radius:10px;padding:12px;margin:12px 0}';document.head.append(style);
const btn=document.createElement('button');btn.id='nl-fault-open';btn.textContent='Störprotokoll';document.body.append(btn);
const panel=document.createElement('section');panel.id='nl-fault-panel';panel.hidden=true;document.body.append(panel);
const muted=()=>localStorage.getItem(MUTE)==='1';
function render(){const all=get(),open=all.filter(x=>!x.done),done=all.filter(x=>x.done);panel.innerHTML='<div class="nl-inner"><button id="nl-close">Schließen</button><h2>Störprotokoll</h2><p>Auf diesem Gerät gespeichert. Noch keine gemeinsame Synchronisierung zwischen Kollegen.</p><button id="nl-mute">'+(muted()?'Ich bin wieder da – Meldungen aktivieren':'Störmeldungen pausieren')+'</button>'+(muted()?'<p>Störmeldungen sind auf diesem Gerät pausiert.</p>':'<h3>Störung melden</h3><select id="nl-machine">'+machines.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select><textarea id="nl-desc" placeholder="Was ist gestört?"></textarea><button id="nl-add">Störung speichern</button><h3>Offene Störungen ('+open.length+')</h3>'+open.map(item).join('')+'<h3>Erledigte Störungen</h3>'+done.map(item).join(''))+'</div>';
panel.querySelector('#nl-close').onclick=()=>panel.hidden=true;
panel.querySelector('#nl-mute').onclick=()=>{localStorage.setItem(MUTE,muted()?'0':'1');render()};
const add=panel.querySelector('#nl-add');if(add)add.onclick=()=>{const desc=panel.querySelector('#nl-desc').value.trim();if(!desc){alert('Bitte Störung beschreiben.');return}const a=get();a.unshift({id:Date.now()+'-'+Math.random(),machine:panel.querySelector('#nl-machine').value,desc,date:new Date().toISOString(),done:false,confirmations:0});save(a);render()};
panel.querySelectorAll('[data-confirm]').forEach(b=>b.onclick=()=>{const a=get(),x=a.find(y=>y.id===b.dataset.confirm);if(!x)return;x.confirmations=(x.confirmations||0)+1;if(x.confirmations>=2){x.done=true;x.doneAt=new Date().toISOString()}save(a);render()});
}
function item(x){return '<article><b>'+esc(x.machine)+'</b> – '+new Date(x.date).toLocaleString('de-DE')+'<p>'+esc(x.desc)+'</p>'+(x.done?'<small>Erledigt: '+new Date(x.doneAt).toLocaleString('de-DE')+'</small>':'<button data-confirm="'+esc(x.id)+'">Behebung bestätigen ('+(x.confirmations||0)+'/2)</button>')+'</article>'}
btn.onclick=()=>{panel.hidden=false;render()};
})();