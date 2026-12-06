
const pages=[...document.querySelectorAll('.page')],tabs=[...document.querySelectorAll('.tab')];let current=0;const prev=document.getElementById('prev'),next=document.getElementById('next'),progress=document.getElementById('progress'),pageNo=document.getElementById('pageNo');function show(n){current=Math.max(0,Math.min(7,n));pages.forEach((p,i)=>p.classList.toggle('active',i===current));tabs.forEach((t,i)=>t.classList.toggle('active',i===current));pageNo.textContent=String(current+1).padStart(2,'0');progress.style.width=((current+1)/8*100)+'%';prev.disabled=current===0;next.disabled=current===7;window.scrollTo({top:0,behavior:'smooth'});}prev.onclick=()=>show(current-1);next.onclick=()=>show(current+1);tabs.forEach(t=>t.onclick=()=>show(+t.dataset.go));document.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>show(+b.dataset.next));document.getElementById('replay').onclick=()=>show(0);

// SUPABASE IMAGE SYSTEM
const SUPABASE_URL = 'https://ylozkurhnkozhrhhypgt.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_QK6A4-4U7rZd5zqHrmfIng_8Brc2Tp8';
const PHOTO_BUCKET = 'photos';

if (!window.supabase) {
  alert('Supabase library is missing. Check the Supabase script in index.html.');
  throw new Error('Supabase library not loaded');
}

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

const defaultPhotoSources = {};

document.querySelectorAll('img[data-photo]').forEach(img => {
  defaultPhotoSources[img.dataset.photo] = img.src;
});

// LOAD SAVED PHOTOS
async function loadSharedPhotos() {
  const { data, error } = await supabaseClient.storage
    .from(PHOTO_BUCKET)
    .list('', { limit: 100 });

  if (error) {
    console.error('Photo loading failed:', error);
    return;
  }

  for (const file of data) {
    const match = file.name.match(/^photo-(\d+)$/);
    if (!match) continue;

    const img = document.querySelector(
      `img[data-photo="${match[1]}"]`
    );

    if (img) {
      const { data: url } = supabaseClient.storage
        .from(PHOTO_BUCKET)
        .getPublicUrl(file.name);

      img.src = url.publicUrl + '?v=' + Date.now();
    }
  }
}

loadSharedPhotos();

// UPLOAD AND REPLACE PHOTOS
document.querySelectorAll('[data-upload]').forEach(input => {
  input.addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;

    const id = event.target.dataset.upload;
    const img = document.querySelector(`img[data-photo="${id}"]`);

    if (!img) {
      alert('Photo display area not found.');
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('Please select an image.');
      event.target.value = '';
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      alert('Image must be smaller than 50 MB.');
      event.target.value = '';
      return;
    }

    input.disabled = true;

    try {
      const filePath = `photo-${id}`;

      const { error: uploadError } = await supabaseClient.storage
        .from(PHOTO_BUCKET)
        .upload(filePath, file, {
          upsert: true,
          contentType: file.type,
          cacheControl: '0'
        });

      if (uploadError) {
        console.error('Upload failed:', uploadError);
        alert('Photo upload failed: ' + uploadError.message);
        return;
      }

      const { data: savedFiles, error: verifyError } =
        await supabaseClient.storage
          .from(PHOTO_BUCKET)
          .list('', { limit: 100 });

      if (verifyError) {
        console.error('Verification failed:', verifyError);
        alert('Upload verification failed: ' + verifyError.message);
        return;
      }

      const saved = savedFiles.some(item => item.name === filePath);

      if (!saved) {
        alert('Photo was not found in storage. Please check Supabase policies.');
        return;
      }

      const { data: url } = supabaseClient.storage
        .from(PHOTO_BUCKET)
        .getPublicUrl(filePath);

      img.src = url.publicUrl + '?v=' + Date.now();

      alert('Photo saved successfully for everyone! ♡');
      event.target.value = '';

    } catch (error) {
      console.error('Photo error:', error);
      alert('Something went wrong: ' + error.message);
    } finally {
      input.disabled = false;
    }
  });
});

// DELETE SHARED PHOTOS
document.querySelectorAll('[data-upload]').forEach(input => {
  const id = input.dataset.upload;
  const label = input.closest('.change-pic');

  if (!label) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = '✕ Delete';
  button.className = 'delete-shared-photo';

  label.after(button);

  button.onclick = async () => {
    if (!confirm('Delete this photo for everyone?')) return;

    button.disabled = true;

    try {
      const { error } = await supabaseClient.storage
        .from(PHOTO_BUCKET)
        .remove([`photo-${id}`]);

      if (error) {
        alert('Delete failed: ' + error.message);
        return;
      }

      const img = document.querySelector(`img[data-photo="${id}"]`);
      if (img) img.src = defaultPhotoSources[id];

      alert('Photo deleted for everyone.');

    } catch (error) {
      alert('Something went wrong: ' + error.message);
    } finally {
      button.disabled = false;
    }
  };
});

const audio=document.getElementById('audio'),songFile=document.getElementById('songFile'),play=document.getElementById('playSong'),status=document.getElementById('musicStatus');songFile.onchange=e=>{let f=e.target.files[0];if(!f)return;audio.src=URL.createObjectURL(f);document.getElementById('songTitle').textContent=f.name.replace(/\.[^.]+$/,'');document.getElementById('songArtist').textContent='Your selected song';audio.play().then(()=>{play.textContent='Ⅱ';status.textContent='Now playing ♡'}).catch(()=>status.textContent='Press play to start')};play.onclick=()=>{if(!audio.src){songFile.click();return}if(audio.paused){audio.play();play.textContent='Ⅱ';status.textContent='Now playing ♡'}else{audio.pause();play.textContent='▶';status.textContent='Paused'}};document.getElementById('stopSong').onclick=()=>{audio.pause();audio.currentTime=0;play.textContent='▶';status.textContent='Stopped'};document.getElementById('backSong').onclick=()=>{audio.currentTime=0;if(audio.src)audio.play()};document.getElementById('soundToggle').onclick=()=>{if(!audio.src){songFile.click();return}audio.muted=!audio.muted;document.getElementById('soundToggle').textContent=audio.muted?'×':'♫'};document.getElementById('full').onclick=()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.()};
document.querySelectorAll('.gift-card').forEach(b=>b.onclick=()=>{document.querySelectorAll('.gift-card').forEach(x=>x.classList.remove('chosen'));b.classList.add('chosen');document.getElementById('wishReveal').innerHTML='<span>✧ ♡ ✧</span><p>'+b.dataset.wish+'</p>';petalBurst()});document.getElementById('wishButton').onclick=()=>{document.getElementById('surpriseMessage').textContent='Your wish has been sent to the stars. May it come true, beautiful soul! ♡';petalBurst(55)};function petalBurst(n=30){for(let i=0;i<n;i++){let e=document.createElement('span');e.className='petal';e.textContent=['✿','♥','✦','❀'][i%4];e.style.left=Math.random()*100+'vw';e.style.animationDuration=(3+Math.random()*3)+'s';e.style.fontSize=(12+Math.random()*18)+'px';document.getElementById('petals').append(e);setTimeout(()=>e.remove(),6500)}}setInterval(()=>{if(Math.random()>.45)petalBurst(1)},1700);show(0);
