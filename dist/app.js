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

/* Public practice activities: all run locally, no account or data submission. */
const practiceDialog=document.createElement('section');
practiceDialog.id='practice-panel';practiceDialog.className='practice-inline';practiceDialog.hidden=true;
practiceDialog.setAttribute('role','region');practiceDialog.setAttribute('aria-labelledby','practice-title');
practiceDialog.innerHTML='<div class="sheet-header"><div><h2 id="practice-title"></h2><p>Փոքր քայլեր՝ ամենօրյա պրակտիկայի համար</p></div><button type="button" class="sheet-close" aria-label="Փակել վարժությունը">×</button></div><div class="sheet-body"></div>';
const practiceGrid=document.querySelector('.practice-grid');
practiceGrid.append(practiceDialog);
const practiceBody=practiceDialog.querySelector('.sheet-body');
let practiceTrigger=null,practiceKind=0,practiceAnimation=null;
const practiceMobile=matchMedia('(max-width:480px)');
function positionPracticePanel(){
 if(practiceMobile.matches&&practiceTrigger)practiceTrigger.closest('.practice-card').after(practiceDialog);
 else practiceGrid.append(practiceDialog);
}
practiceMobile.addEventListener('change',positionPracticePanel);
const dictionary=[
['confidence','վստահություն','Practice helps me build confidence.'],
['achieve','հասնել նպատակին','I want to achieve my goals.'],
['improve','բարելավել','I practise to improve my English.'],
['opportunity','հնարավորություն','Learning creates new opportunities.'],
['schedule','ժամանակացույց','Let me check my schedule.'],
['support','աջակցություն','Thank you for your support.'],
['learn','սովորել','I learn something new every day.'],
['journey','ճանապարհորդություն, ուղի','Learning is a journey.']
];
const listeningText='Hi, my name is Emma. I live in a small town near London. Every Saturday, I go to the library at ten in the morning. I like reading books about travel. After the library, I meet my friend Anna for lunch.';
const readingText='Daniel works in a bookshop. He starts work at nine in the morning and finishes at five. On his way home, he stops at a small café. He usually orders tea and reads for twenty minutes. On Fridays, his sister joins him at the café.';
function sayPractice(text,slow=false){
 if(!('speechSynthesis' in window)){showAudioMessage('Այս բրաուզերում ձայնային ընթերցումը հասանելի չէ։ Կարող ես բացել տեքստը և շարունակել վարժությունը։');return}
 speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-GB';utterance.rate=slow?.72:.9;
 const voice=speechSynthesis.getVoices().find(v=>v.lang==='en-GB')||speechSynthesis.getVoices().find(v=>v.lang.startsWith('en'));
 if(voice)utterance.voice=voice;
 utterance.onstart=()=>showAudioMessage('Նվագարկվում է…');
 utterance.onend=()=>showAudioMessage('Լսումն ավարտված է։ Կարող ես կրկին լսել։');
 utterance.onerror=()=>showAudioMessage('Ձայնը չհաջողվեց նվագարկել։ Փորձիր կրկին կամ բացիր տեքստը։');
 speechSynthesis.speak(utterance);
}
function showAudioMessage(text){const node=practiceBody.querySelector('.audio-status');if(node)node.textContent=text}
function renderDictionary(){
 practiceBody.innerHTML='<p class="sheet-lead">Փնտրիր բառը անգլերենով կամ հայերենով։ Այս փոքր բառարանում կա 8 բառ։</p><label class="sheet-field">Որոնել բառ<input type="search" id="practice-search" autocomplete="off" placeholder="Օրինակ՝ learn կամ սովորել"></label><div class="word-results" aria-live="polite"></div>';
 const results=practiceBody.querySelector('.word-results');
 function filterWords(value){results.replaceChildren();const query=value.trim().toLocaleLowerCase();const words=dictionary.filter(w=>(w[0]+' '+w[1]).toLocaleLowerCase().includes(query));
 if(!words.length){const p=document.createElement('p');p.textContent='Այդ բառը դեռ չկա այս փոքր բառարանում։ Փորձիր մեկ այլ բառ։';results.append(p);return}
 words.forEach(([word,meaning,example])=>{const card=document.createElement('article');card.className='word-entry';const h=document.createElement('h3');h.textContent=word;const m=document.createElement('p');m.className='word-meaning';m.textContent=meaning;const e=document.createElement('p');e.className='word-example';e.lang='en';e.textContent=example;card.append(h,m,e);if('speechSynthesis'in window){const button=document.createElement('button');button.type='button';button.textContent='Լսել բառը';button.onclick=()=>sayPractice(word);card.append(button)}results.append(card)});
 }
 practiceBody.querySelector('input').addEventListener('input',e=>filterWords(e.target.value));filterWords('');
}
function quizMarkup(kind){
 const questions=kind===2?[
 {q:'Where does Emma go on Saturdays?',answers:['To the library','To school','To the park'],correct:0},
 {q:'What does Emma like reading about?',answers:['Cooking','Travel','Sports'],correct:1}
 ]:[
 {q:'What time does Daniel finish work?',answers:['At nine','At five','At twenty past five'],correct:1},
 {q:'Who joins Daniel on Fridays?',answers:['His sister','His teacher','His neighbour'],correct:0}
 ];
 return {questions,markup:'<form class="practice-quiz">'+questions.map((q,i)=>'<fieldset class="exercise-question"><legend>'+ (i+1)+'. '+q.q+'</legend>'+q.answers.map((a,j)=>'<label class="exercise-answer"><input type="radio" name="q'+i+'" value="'+j+'" required> <span lang="en">'+a+'</span></label>').join('')+'</fieldset>').join('')+'<button class="button" type="submit">Ստուգել պատասխանները</button><div class="quiz-status" role="status"></div></form>'};
}
function renderQuiz(kind){
 const {questions,markup}=quizMarkup(kind);
 practiceBody.innerHTML=kind===2?'<p class="sheet-lead">Լսիր փոքր պատմությունը, ապա պատասխանիր հարցերին։</p><div class="exercise-audio"><span class="audio-symbol" aria-hidden="true">◖◗</span><div><b>Emma’s Saturday</b><p>Անգլերեն · Սարքի ձայնով ընթերցում</p><div class="audio-actions"><button type="button" data-play>Լսել</button><button type="button" data-slow>Լսել դանդաղ</button><button type="button" class="audio-stop" data-stop>Կանգնեցնել</button></div></div></div><p class="audio-status tiny" role="status"></p><details class="transcript"><summary>Բացել լսողական տեքստը</summary><p lang="en">'+listeningText+'</p></details>'+markup:
 '<p class="sheet-lead">Կարդա կարճ տեքստը և ընտրիր ճիշտ պատասխանները։</p><div class="reading-passage" lang="en">'+readingText+'</div>'+markup;
 if(kind===2){practiceBody.querySelector('[data-play]').onclick=()=>sayPractice(listeningText);practiceBody.querySelector('[data-slow]').onclick=()=>sayPractice(listeningText,true);practiceBody.querySelector('[data-stop]').onclick=()=>{if('speechSynthesis'in window)speechSynthesis.cancel();showAudioMessage('Նվագարկումը կանգնեցված է։')};if(!('speechSynthesis'in window))showAudioMessage('Ձայնային ընթերցումը հասանելի չէ։ Բացիր տեքստը՝ վարժությունը շարունակելու համար։')}
 const quiz=practiceBody.querySelector('form');
 quiz.onsubmit=e=>{e.preventDefault();if(!quiz.reportValidity())return;let score=0;questions.forEach((q,i)=>{const chosen=Number(new FormData(quiz).get('q'+i));if(chosen===q.correct)score++;quiz.querySelectorAll('[name="q'+i+'"]').forEach(input=>{input.closest('label').classList.toggle('correct',Number(input.value)===q.correct);input.closest('label').classList.toggle('incorrect',input.checked&&Number(input.value)!==q.correct)})});quiz.querySelector('.quiz-status').innerHTML='<div class="exercise-result">'+(score===questions.length?'Հրաշալի՛ է։ Բոլոր պատասխանները ճիշտ են։':'Ճիշտ պատասխաններ՝ '+score+' / '+questions.length+'։ Ճիշտ տարբերակները նշված են կանաչով։ Կարող ես կրկին փորձել։')+'</div>'};
}
function renderGame(){
 const pairs=[['learn','սովորել'],['book','գիրք'],['listen','լսել'],['friend','ընկեր']];
 practiceBody.innerHTML='<p class="sheet-lead">Ընտրիր անգլերեն բառը, ապա դրա հայերեն նշանակությունը։ Գտիր բոլոր 4 զույգերը։</p><div class="match-score"><b id="match-score">0 / 4 զույգ</b><button type="button" class="button outline" id="match-reset">Սկսել նորից</button></div><div class="match-grid"><div class="match-column">'+pairs.map((p,i)=>'<button type="button" class="match-word" data-side="en" data-pair="'+i+'" aria-pressed="false">'+p[0]+'</button>').join('')+'</div><div class="match-column">'+[2,0,3,1].map(i=>'<button type="button" class="match-word" data-side="hy" data-pair="'+i+'" aria-pressed="false">'+pairs[i][1]+'</button>').join('')+'</div></div><p class="exercise-result" id="match-message" role="status">Սկսենք առաջին զույգից։</p>';
 let selected=null,score=0;
 const buttons=[...practiceBody.querySelectorAll('.match-word')];
 function clear(){buttons.forEach(b=>{b.classList.remove('selected');b.setAttribute('aria-pressed','false')})}
 buttons.forEach(button=>button.onclick=()=>{const message=practiceBody.querySelector('#match-message');if(!selected||selected.dataset.side===button.dataset.side){clear();selected=button;button.classList.add('selected');button.setAttribute('aria-pressed','true');message.textContent='Հիմա ընտրիր նշանակությունը մյուս սյունակից։';return}
 if(selected.dataset.pair===button.dataset.pair){selected.disabled=true;button.disabled=true;score++;practiceBody.querySelector('#match-score').textContent=score+' / 4 զույգ';message.textContent=score===4?'Հրաշալի՛ է։ Գտար բոլոր 4 զույգերը։':'Ճիշտ զույգ է։ Շարունակիր։'}else message.textContent='Այս բառերը զույգ չեն։ Փորձիր կրկին։';
 selected=null;clear();
 });
 practiceBody.querySelector('#match-reset').onclick=renderGame;
}
function setPracticeButton(button,expanded){
 button.setAttribute('aria-expanded',String(expanded));
 button.closest('.practice-card').classList.toggle('practice-active',expanded);
 button.innerHTML=expanded?'Փակել <span aria-hidden="true">−</span>':'Փորձել հիմա <span aria-hidden="true">＋</span>';
}
function closePractice(){
 if(practiceDialog.hidden)return;
 if('speechSynthesis'in window)speechSynthesis.cancel();
 const closingHeight=practiceDialog.getBoundingClientRect().height;
 practiceAnimation?.cancel();
 practiceBody.getAnimations().forEach(animation=>animation.cancel());
 const trigger=practiceTrigger;
 const finish=()=>{practiceDialog.hidden=true;if(trigger)setPracticeButton(trigger,false);trigger?.focus({preventScroll:true});practiceTrigger=null};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
 practiceAnimation=practiceDialog.animate([{height:closingHeight+'px',opacity:1},{height:'0px',opacity:0}],{duration:340,easing:'cubic-bezier(.4,0,.2,1)'});
 practiceAnimation.onfinish=finish;
}
practiceDialog.querySelector('.sheet-close').onclick=closePractice;
practiceDialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closePractice()}});
document.querySelectorAll('[data-practice]').forEach(button=>{
 button.removeAttribute('aria-haspopup');button.setAttribute('aria-controls','practice-panel');button.setAttribute('aria-expanded','false');
 button.addEventListener('click',()=>{
  if(practiceTrigger===button&&!practiceDialog.hidden){closePractice();return}
  const wasOpen=!practiceDialog.hidden;
  const previousHeight=wasOpen?practiceDialog.getBoundingClientRect().height:0;
  practiceAnimation?.cancel();
  practiceBody.getAnimations().forEach(animation=>animation.cancel());
  if('speechSynthesis'in window)speechSynthesis.cancel();
  if(practiceTrigger)setPracticeButton(practiceTrigger,false);
  practiceTrigger=button;practiceKind=Number(button.dataset.practice);
  document.getElementById('practice-title').textContent=['Առցանց բառարան','Ընթերցանություն','Լսողական վարժություններ','Ուսուցողական խաղեր'][practiceKind];
  if(practiceKind===0)renderDictionary();else if(practiceKind===3)renderGame();else renderQuiz(practiceKind);
  positionPracticePanel();practiceDialog.hidden=false;setPracticeButton(button,true);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const targetHeight=practiceDialog.getBoundingClientRect().height;
   practiceAnimation=practiceDialog.animate([{height:previousHeight+'px',opacity:wasOpen?1:.3},{height:targetHeight+'px',opacity:1}],{duration:wasOpen?400:560,easing:'cubic-bezier(.22,.61,.36,1)'});
   if(!wasOpen)practiceBody.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,delay:70,easing:'ease-out',fill:'backwards'});
  }
 });
});
