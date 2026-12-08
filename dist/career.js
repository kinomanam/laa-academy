const form=document.querySelector('#application-form');
const menu=document.querySelector('#main-nav');
const toggle=document.querySelector('.menu-toggle');
const closeMenu=()=>{menu.classList.remove('open');toggle.setAttribute('aria-expanded','false')};
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));menu.classList.toggle('open',open)});
menu.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu()});
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu()});
document.querySelector('#year').textContent=new Date().getFullYear();
const context=document.querySelector('#form-context');
function updateContext(){const waiting=['Ֆինանսներ','Բիզնեսի զարգացում'].includes(form.elements.program.value);context.textContent=waiting?'Այս ուղղությունը դեռ չի մեկնարկել։ Հայտը թողնելու դեպքում կտեղեկացնենք մեկնարկի մասին։':'Սա հետաքրքրության հայտ է․ այն վճարում կամ դասընթացի հասանելիություն չի տրամադրում։'}
form.elements.program.addEventListener('change',updateContext);
document.querySelectorAll('[data-course]').forEach(link=>link.addEventListener('click',()=>{form.elements.program.value=link.dataset.course;updateContext()}));
let requestId=crypto.randomUUID();let lastData='';
form.addEventListener('submit',async event=>{event.preventDefault();const status=document.querySelector('#form-status');const button=form.querySelector('button[type=submit]');const contact=form.elements.contact.value.trim();const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;const phone=/^\+?[\d\s().-]{7,30}$/;if(!email.test(contact)&&!(phone.test(contact)&&contact.replace(/\D/g,'').length>=7)){status.textContent='Մուտքագրիր վավեր հեռախոսահամար կամ էլ․ փոստ։';form.elements.contact.focus();return}const payload={name:form.elements.name.value.trim(),contact,program:form.elements.program.value,format:'Ինքնուրույն ուսուցում',wantsTest:false,consent:form.elements.consent.checked,website:form.elements.website.value};const signature=JSON.stringify(payload);if(signature!==lastData){requestId=crypto.randomUUID();lastData=signature}button.disabled=true;button.textContent='Ուղարկվում է…';status.textContent='';try{const response=await fetch('/api/apply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:requestId,...payload}),signal:AbortSignal.timeout(15000)});const result=await response.json().catch(()=>({}));if(!response.ok||result.received!==true){status.textContent=response.status===429?'Այս պահին չափազանց շատ հայտեր են ուղարկվել։ Փորձիր ավելի ուշ։':'Չհաջողվեց ուղարկել հայտը։ Խնդրում ենք նորից փորձել կամ փորձել ավելի ուշ։';return}form.hidden=true;const success=document.querySelector('.application-success');success.hidden=false;document.querySelector('#success-title').focus({preventScroll:true});success.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});}catch{status.textContent='Կապը ընդհատվել է։ Փորձիր նորից․ կրկնակի սեղմումը նոր հայտ չի ստեղծի։';}finally{button.disabled=false;button.textContent='Ուղարկել հետաքրքրության հայտը';}});
document.querySelector('#new-application').addEventListener('click',()=>{form.reset();form.hidden=false;document.querySelector('.application-success').hidden=true;requestId=crypto.randomUUID();lastData='';updateContext();form.elements.name.focus()});

const header=document.querySelector('.site-header');
const sectionLinks=[...header.querySelectorAll('a[href^="#"]')].filter(a=>a.getAttribute('href')!=='#home');
const readingSections=[...document.querySelectorAll('main section[id]')];
let scrollQueued=false;
function updateReadingSection(){
 const readingLine=header.getBoundingClientRect().height+Math.min(innerHeight*.25,180);
 let current=readingSections[0]?.id;
 for(const section of readingSections){if(section.getBoundingClientRect().top<=readingLine)current=section.id;}
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-8)current='apply';
 header.classList.toggle('scrolled',scrollY>16);
 for(const link of sectionLinks){const active=link.getAttribute('href')==='#'+current;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}
 scrollQueued=false;
}
function queueReadingUpdate(){if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateReadingSection);}}
addEventListener('scroll',queueReadingUpdate,{passive:true});addEventListener('resize',queueReadingUpdate);updateReadingSection();
