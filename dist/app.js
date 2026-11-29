const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Բացել ընտրացանկը')}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Փակել ընտրացանկը':'Բացել ընտրացանկը')});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();menu.focus()}});
const form=document.getElementById('application-form');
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
  status.textContent='Շնորհակալություն։ Քո հայտը ստացվել է։ Մենք կկապվենք քեզ հետ։';form.reset();submissionId=crypto.randomUUID();
 }catch(error){status.textContent=error.message==='Failed to fetch'?'Կապի խնդիր է առաջացել։ Խնդրում ենք ստուգել ինտերնետը և կրկին փորձել։':error.message}
 finally{button.disabled=false;button.textContent='Ուղարկել հայտը'}
});
document.getElementById('year').textContent=new Date().getFullYear();
if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){nav.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+entry.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}})},{rootMargin:'-20% 0px -55% 0px'});document.querySelectorAll('section[id]').forEach(s=>observer.observe(s))}
