const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Բացել ընտրացանկը')}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Փակել ընտրացանկը':'Բացել ընտրացանկը')});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();menu.focus()}});
const form=document.getElementById('application-form');
const confirmation=document.createElement('div');
confirmation.className='application-success';
confirmation.hidden=true;
confirmation.setAttribute('role','region');
confirmation.setAttribute('aria-labelledby','success-heading');
confirmation.innerHTML=`<div class="success-icon" aria-hidden="true"><svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="29"/><path d="m19 32 9 9 18-19"/></svg></div><span class="success-label">ՀԱՅՏԸ ՍՏԱՑՎԱԾ Է</span><h3 id="success-heading" tabindex="-1">Շնորհակալություն։</h3><p class="success-message">Քո հայտը հաջողությամբ ստացվել է։</p><p class="success-detail">Մենք կկապվենք քեզ հետ նշված հեռախոսահամարով կամ էլ․ փոստով՝ հաջորդ քայլերը քննարկելու համար։</p><button type="button" class="button success-again">Լրացնել նոր հայտ</button>`;
form.after(confirmation);
function showApplication(){confirmation.hidden=true;form.hidden=false}
confirmation.querySelector('button').addEventListener('click',()=>{showApplication();form.elements.name.focus()});
document.querySelectorAll('a[href="#apply"]').forEach(a=>a.addEventListener('click',showApplication));
document.querySelectorAll('[data-program]').forEach(a=>a.addEventListener('click',()=>{form.elements.program.value=a.dataset.program}));
document.querySelectorAll('[data-format]').forEach(a=>a.addEventListener('click',()=>{form.elements.format.value=a.dataset.format}));
document.getElementById('test-link').addEventListener('click',()=>{form.elements.test.checked=true});
let submissionId=crypto.randomUUID();
form.addEventListener('submit',async e=>{
 e.preventDefault();if(!form.reportValidity())return;
 const button=form.querySelector('[type=submit]'),status=document.getElementById('form-status');
 const data=new FormData(form);button.disabled=true;button.textContent='Ուղարկվում է…';status.textContent='';
 try{
  const response=await fetch('/api/apply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:submissionId,name:data.get('name'),contact:data.get('contact'),program:data.get('program'),format:data.get('format'),wantsTest:data.has('test'),consent:data.has('consent'),website:data.get('website')})});
  if(!response.ok)throw new Error(response.status===429?'Շատ հաճախակի հայտեր։ Խնդրում ենք փորձել մի քանի րոպեից։':'Չհաջողվեց ուղարկել հայտը։ Խնդրում ենք կրկին փորձել։');
  const result=await response.json();
  if(result.received!==true)throw new Error('Չհաջողվեց հաստատել հայտը։ Խնդրում ենք կրկին փորձել։');
  form.reset();submissionId=crypto.randomUUID();
  form.hidden=true;confirmation.hidden=false;
  confirmation.querySelector('h3').focus({preventScroll:true});
  confirmation.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});
 }catch(error){status.textContent=error.message==='Failed to fetch'?'Կապի խնդիր է առաջացել։ Խնդրում ենք ստուգել ինտերնետը և կրկին փորձել։':error.message}
 finally{button.disabled=false;button.textContent='Ուղարկել հայտը'}
});
document.getElementById('year').textContent=new Date().getFullYear();
if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){nav.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+entry.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}})},{rootMargin:'-20% 0px -55% 0px'});document.querySelectorAll('section[id]').forEach(s=>observer.observe(s))}
