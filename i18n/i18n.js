/* TOA language toggle (ID / EN). Translates rendered text using a dictionary + patterns.
   Usage: <script src="/i18n/i18n.js" data-dict="/i18n/en-landing.json" defer></script> */
(function(){
  var me=document.currentScript,DICT_URL=me&&me.getAttribute('data-dict');if(!DICT_URL)return;
  var LANG='id',D=null,R=[],GW={},orig=new WeakMap(),ATTRS=['placeholder','aria-label','title'],busy=false;
  try{LANG=localStorage.getItem('toa-lang')==='en'?'en':'id'}catch(e){}
  function tr(t){var k=t.replace(/\s+/g,' ').trim();if(!k)return null;
    if(Object.prototype.hasOwnProperty.call(D,k))return D[k];
    for(var i=0;i<R.length;i++){var m=k.match(R[i][0]);if(m)return R[i][1].replace(/\{\$(\d)\}/g,function(_,n){return GW[m[n]]||m[n]}).replace(/\$(\d)/g,function(_,n){var v=m[n];return D[v]||v})}
    return null}
  function skip(el){return !el||/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(el.tagName)||el.closest('[data-noi18n]')}
  function doText(n){if(skip(n.parentElement))return;var rec=orig.get(n),cur=n.nodeValue;
    if(rec&&cur===rec.tr)return;var o=cur,t=tr(o);if(t===null){if(rec)orig.delete(n);return}
    var lead=o.match(/^\s*/)[0],trail=o.match(/\s*$/)[0];t=lead+t+trail;orig.set(n,{o:o,tr:t});n.nodeValue=t}
  function doEl(el){if(skip(el))return;ATTRS.forEach(function(a){var v=el.getAttribute(a);if(!v)return;
    var key='data-i18n-'+a,o=el.getAttribute(key);if(o!==null&&v===el.getAttribute(key+'-en'))return;
    var t=tr(v);if(t===null)return;el.setAttribute(key,v);el.setAttribute(key+'-en',t);el.setAttribute(a,t)})}
  function walk(root){if(root.nodeType===3){doText(root);return}if(root.nodeType!==1)return;doEl(root);
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),n;while(n=w.nextNode()){n.nodeType===3?doText(n):doEl(n)}}
  function restore(){var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),n;
    while(n=w.nextNode()){if(n.nodeType===3){var r=orig.get(n);if(r&&n.nodeValue===r.tr)n.nodeValue=r.o;orig.delete(n)}
      else ATTRS.forEach(function(a){var k='data-i18n-'+a,o=n.getAttribute(k);if(o!==null){if(n.getAttribute(a)===n.getAttribute(k+'-en'))n.setAttribute(a,o);n.removeAttribute(k);n.removeAttribute(k+'-en')}})}}
  var mo=new MutationObserver(function(ms){if(LANG!=='en'||busy)return;busy=true;
    ms.forEach(function(m){if(m.type==='characterData')doText(m.target);else if(m.type==='attributes')doEl(m.target);else m.addedNodes.forEach(walk)});busy=false});
  function load(cb){if(D){cb();return}fetch(DICT_URL).then(function(r){return r.json()}).then(function(j){D=j.dict;GW=j.gw||{};R=j.rules.map(function(x){return [new RegExp(x[0]),x[1]]});cb()}).catch(function(){})}
  function apply(){document.documentElement.lang=LANG;btn.textContent=LANG==='en'?'🌐 ID':'🌐 EN';btn.setAttribute('aria-label',LANG==='en'?'Ganti ke Bahasa Indonesia':'Switch to English');
    if(LANG==='en')load(function(){busy=true;walk(document.body);busy=false;mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS})});
    else{mo.disconnect();restore()}}
  var btn=document.createElement('button');btn.type='button';btn.setAttribute('data-noi18n','');
  btn.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);right:12px;z-index:60;font:600 13px/1 -apple-system,BlinkMacSystemFont,sans-serif;padding:9px 13px;border-radius:999px;border:1.5px solid #2F6A23;background:#fff;color:#2F6A23;box-shadow:0 2px 10px rgba(0,0,0,.12);cursor:pointer';
  btn.addEventListener('click',function(){LANG=LANG==='en'?'id':'en';try{localStorage.setItem('toa-lang',LANG)}catch(e){}apply()});
  function init(){document.body.appendChild(btn);apply()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
