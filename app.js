'use strict';
// Supply the public site ID and deployed hostname together. Never put an API key here.
const analytics = { websiteId: '', hostname: '', script: 'https://cloud.umami.is/script.js' };
const $ = id => document.getElementById(id);
const video = $('video'), dialog = $('panel');
const configured = !!analytics.websiteId && location.protocol === 'https:' && location.hostname === analytics.hostname;
const pref = 'opensidecar-metrics-v1';
let consent = null;
if (configured) {try {consent = localStorage.getItem(pref)} catch {}}
function loadStats(){
  if(!configured || consent !== 'yes' || $('stats')) return;
  const script = document.createElement('script');
  script.id='stats';script.src=analytics.script;
  script.dataset.websiteId=analytics.websiteId;
  script.dataset.excludeSearch='true';script.dataset.excludeHash='true';
  script.defer=true; document.head.append(script);
}
function report(name){
  if(configured && consent === 'yes' && window.umami) window.umami.track(name);
}
function privacy(){
  $('choices').hidden=!configured;
  $('state').textContent=configured ?
    'With permission, Umami receives visits, referring sites, video interactions and download clicks. Your choice is saved on this browser. You can change it here at any time. Current choice: '+(consent==='yes'?'allowed':'off')+'.' :
    'Analytics are not configured. This page sends no analytics events.';
  dialog.showModal();
}
function choose(v){
  const wasOn=consent==='yes';consent=v;
  try {localStorage.setItem(pref,v)} catch {}
  dialog.close();
  if(wasOn && v==='no') location.reload(); else loadStats();
}
$('yes').onclick=()=>choose('yes');$('no').onclick=()=>choose('no');
$('privacy').onclick=privacy;dialog.querySelector('.close').onclick=()=>dialog.close();
if(configured && !consent) privacy(); else loadStats();
document.querySelectorAll('[data-event]').forEach(el=>el.addEventListener('click',()=>report(el.dataset.event)));
const jumps=[...document.querySelectorAll('[data-time]')];
function play(at){
  $('player').classList.add('started');
  if(typeof at==='number') video.currentTime=at;
  if(video.getBoundingClientRect().top<0 || video.getBoundingClientRect().bottom>innerHeight)
    video.scrollIntoView({block:'center'});
  video.play().catch(()=>{if(video.error) $('watch').textContent='Open video file';});
}
$('watch').onclick=()=>{if(video.error)location.href=video.src;else play(0)};
$('play').onclick=()=>play(0);
jumps.forEach(button=>button.onclick=()=>{play(+button.dataset.time);report('chapter_'+button.dataset.time)});
video.addEventListener('playing',()=>{$('player').classList.add('started');$('watch').textContent='Restart film';report('video_play')},{once:true});
video.addEventListener('ended',()=>report('video_end'));
video.addEventListener('timeupdate',()=>{
  let selected=jumps.filter(b=>+b.dataset.time<=video.currentTime).pop();
  jumps.forEach(b=>b.classList.toggle('active',b===selected));
});
