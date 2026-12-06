
// Supabase shared photo storage
const SUPABASE_URL = 'https://ylozkurhnkozhrhhypgt.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_QK6A4-4U7rZd5zqHrmfIng_8Brc2Tp8';
const PHOTO_BUCKET = 'photos';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const defaultPhotoSources = {};
document.querySelectorAll('img[data-photo]').forEach(img => {
  defaultPhotoSources[img.dataset.photo] = img.getAttribute('src');
});
async function loadSharedPhotos() {
  const { data, error } = await supabaseClient.storage.from(PHOTO_BUCKET).list('', { limit: 100 });
  if (error) { console.error('Could not load shared photos:', error.message); return; }
  (data || []).forEach(file => {
    const match = file.name.match(/^photo-(\\d+)$/);
    if (!match) return;
    const img = document.querySelector(`img[data-photo="${match[1]}"]`);
    if (img) {
      const { data: urlData } = supabaseClient.storage.from(PHOTO_BUCKET).getPublicUrl(file.name);
      img.src = urlData.publicUrl + '?v=' + encodeURIComponent(file.updated_at || file.created_at || Date.now());
    }
  });
}
loadSharedPhotos();

const pages=[...document.querySelectorAll('.page')],tabs=[...document.querySelectorAll('.tab')];let current=0;const prev=document.getElementById('prev'),next=document.getElementById('next'),progress=document.getElementById('progress'),pageNo=document.getElementById('pageNo');function show(n){current=Math.max(0,Math.min(7,n));pages.forEach((p,i)=>p.classList.toggle('active',i===current));tabs.forEach((t,i)=>t.classList.toggle('active',i===current));pageNo.textContent=String(current+1).padStart(2,'0');progress.style.width=((current+1)/8*100)+'%';prev.disabled=current===0;next.disabled=current===7;window.scrollTo({top:0,behavior:'smooth'});}prev.onclick=()=>show(current-1);next.onclick=()=>show(current+1);tabs.forEach(t=>t.onclick=()=>show(+t.dataset.go));document.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>show(+b.dataset.next));document.getElementById('replay').onclick=()=>show(0);
document.querySelectorAll('[data-upload]').forEach(inp=>inp.addEventListener('change',async e=>{
  const f=e.target.files[0]; if(!f)return;
  const id=e.target.dataset.upload, img=document.querySelector(`img[data-photo="${id}"]`);
  if(!img)return;
  if(!f.type.startsWith('image/')){alert('Please choose an image file.');e.target.value='';return;}
  const path=`photo-${id}`;
  const label=inp.closest('.change-pic');
  const oldText=label ? label.childNodes[0].textContent : '';
  if(label){label.childNodes[0].textContent='Uploading… ';}
  const {error}=await supabaseClient.storage.from(PHOTO_BUCKET).upload(path,f,{upsert:true,contentType:f.type,cacheControl:'0'});
  if(error){alert('Photo upload failed: '+error.message);if(label)label.childNodes[0].textContent=oldText;e.target.value='';return;}
  const {data:urlData}=supabaseClient.storage.from(PHOTO_BUCKET).getPublicUrl(path);
  img.src=urlData.publicUrl+'?v='+Date.now();
  img.dataset.sharedPhoto='true';
  if(label)label.childNodes[0].textContent=oldText;
  e.target.value='';
}));
document.querySelectorAll('[data-upload]').forEach(inp=>{
  const label=inp.closest('.change-pic');
  if(!label || label.parentElement.querySelector('.delete-shared-photo'))return;
  const del=document.createElement('button');
  del.type='button';del.className='delete-shared-photo';del.textContent='✕ Delete';
  del.style.cssText='display:block;margin:6px auto 0;padding:5px 10px;border:1px solid currentColor;border-radius:20px;background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer;';
  label.insertAdjacentElement('afterend',del);
  del.addEventListener('click',async()=>{
    if(!confirm('Delete this shared photo for everyone?'))return;
    del.disabled=true;del.textContent='Deleting…';
    const {error}=await supabaseClient.storage.from(PHOTO_BUCKET).remove([`photo-${inp.dataset.upload}`]);
    if(error){alert('Photo delete failed: '+error.message);del.disabled=false;del.textContent='✕ Delete';return;}
    const img=document.querySelector(`img[data-photo="${inp.dataset.upload}"]`);
    if(img){img.src=defaultPhotoSources[inp.dataset.upload];delete img.dataset.sharedPhoto;}
    del.disabled=false;del.textContent='✕ Delete';
  });
});
const audio=document.getElementById('audio'),songFile=document.getElementById('songFile'),play=document.getElementById('playSong'),status=document.getElementById('musicStatus');songFile.onchange=e=>{let f=e.target.files[0];if(!f)return;audio.src=URL.createObjectURL(f);document.getElementById('songTitle').textContent=f.name.replace(/\.[^.]+$/,'');document.getElementById('songArtist').textContent='Your selected song';audio.play().then(()=>{play.textContent='Ⅱ';status.textContent='Now playing ♡'}).catch(()=>status.textContent='Press play to start')};play.onclick=()=>{if(!audio.src){songFile.click();return}if(audio.paused){audio.play();play.textContent='Ⅱ';status.textContent='Now playing ♡'}else{audio.pause();play.textContent='▶';status.textContent='Paused'}};document.getElementById('stopSong').onclick=()=>{audio.pause();audio.currentTime=0;play.textContent='▶';status.textContent='Stopped'};document.getElementById('backSong').onclick=()=>{audio.currentTime=0;if(audio.src)audio.play()};document.getElementById('soundToggle').onclick=()=>{if(!audio.src){songFile.click();return}audio.muted=!audio.muted;document.getElementById('soundToggle').textContent=audio.muted?'×':'♫'};document.getElementById('full').onclick=()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.()};
document.querySelectorAll('.gift-card').forEach(b=>b.onclick=()=>{document.querySelectorAll('.gift-card').forEach(x=>x.classList.remove('chosen'));b.classList.add('chosen');document.getElementById('wishReveal').innerHTML='<span>✧ ♡ ✧</span><p>'+b.dataset.wish+'</p>';petalBurst()});document.getElementById('wishButton').onclick=()=>{document.getElementById('surpriseMessage').textContent='Your wish has been sent to the stars. May it come true, beautiful soul! ♡';petalBurst(55)};function petalBurst(n=30){for(let i=0;i<n;i++){let e=document.createElement('span');e.className='petal';e.textContent=['✿','♥','✦','❀'][i%4];e.style.left=Math.random()*100+'vw';e.style.animationDuration=(3+Math.random()*3)+'s';e.style.fontSize=(12+Math.random()*18)+'px';document.getElementById('petals').append(e);setTimeout(()=>e.remove(),6500)}}setInterval(()=>{if(Math.random()>.45)petalBurst(1)},1700);show(0);