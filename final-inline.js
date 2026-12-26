
const KEY='systemData';
let old={};try{old=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
const data={...old, name:old.name||'Влад',xp:Number(old.xp)||0,level:Number(old.level)||1,strength:Number(old.strength)||1,statEndurance:(Number(old.statEndurance)===10?1:(Number(old.statEndurance)||1)),statAgility:(Number(old.statAgility)===10?1:(Number(old.statAgility)||1)),statIntellect:(Number(old.statIntellect)===10?1:(Number(old.statIntellect)||1)),statDiscipline:(Number(old.statDiscipline)===10?1:(Number(old.statDiscipline)||1)),streak:Number(old.streak)||0,sessions:Number(old.sessions)||0,totalMeditation:Number(old.totalMeditation)||0,workouts:Array.isArray(old.workouts)?old.workouts:[],trades:Array.isArray(old.trades)?old.trades:[],missionDate:old.missionDate||'',missions:old.missions||{},weeklyDate:old.weeklyDate||'',weekly:old.weekly||{},finance:{income:50000,debt:53000,savings:0,payment:14800,housing:26000,food:5000,transport:0,fun:3000,other:0,...(old.finance||{})},investments:Array.isArray(old.investments)?old.investments:[],achievements:old.achievements||{},penalties:Array.isArray(old.penalties)?old.penalties:[],habits:Array.isArray(old.habits)?old.habits:[],habitChecks:old.habitChecks&&typeof old.habitChecks==='object'?old.habitChecks:{},routine:Array.isArray(old.routine)?old.routine:[],routineChecks:old.routineChecks&&typeof old.routineChecks==='object'?old.routineChecks:{},goals:Array.isArray(old.goals)?old.goals:[],rankProgress:['E','D','C','B','A','S'].includes(old.rankProgress)?old.rankProgress:(Number(old.level)>=50?'S':Number(old.level)>=35?'A':Number(old.level)>=22?'B':Number(old.level)>=12?'C':Number(old.level)>=5?'D':'E'),rankBattle:old.rankBattle&&typeof old.rankBattle==='object'?old.rankBattle:{},dumbbellProgress:old.dumbbellProgress&&typeof old.dumbbellProgress==='object'?old.dumbbellProgress:{},dumbbellHistory:Array.isArray(old.dumbbellHistory)?old.dumbbellHistory:[]};
function persist(){try{localStorage.setItem(KEY,JSON.stringify(data));return true}catch(e){alert('Не удалось сохранить данные. Возможно, память браузера заполнена. Удали или уменьши размер скриншота и попробуй снова.');return false}}
// Save the one-time base-stat migration while preserving all other player data.
persist();
function save(){persist();render()}
function levelUp(){while(data.xp>=data.level*100){data.xp-=data.level*100;data.level++}}
function rank(){return ['E','D','C','B','A','S'].includes(data.rankProgress)?data.rankProgress:'E'}
function dayKey(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function weekKey(){let d=new Date();let n=new Date(d.getFullYear(),0,1);return d.getFullYear()+'-W'+Math.ceil((((d-n)/86400000)+n.getDay()+1)/7)}
const rankOrder=['E','D','C','B','A','S'];
const rankTitles={E:'НОВИЧОК',D:'УЧЕНИК',C:'РЫЦАРЬ',B:'ЭЛИТА',A:'МАГИСТР',S:'МАСТЕР'};
function monthKey(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
function freshBossState(){return {hits:0,defeated:false}}
function ensureRankBattleState(){
 const b=data.rankBattle&&typeof data.rankBattle==='object'?data.rankBattle:(data.rankBattle={});
 if(b.weekKey!==weekKey()){b.weekKey=weekKey();b.weekly=freshBossState()}
 if(b.monthKey!==monthKey()){b.monthKey=monthKey();b.monthly=freshBossState()}
 for(const key of ['weekly','monthly','main']){
  if(!b[key]||typeof b[key]!=='object')b[key]=freshBossState();
  b[key].hits=Math.max(0,Math.min(3,Number(b[key].hits)||0));
  b[key].defeated=!!b[key].defeated||b[key].hits>=3;
 }
 b.playerHealth=100;
 b.log=Array.isArray(b.log)?b.log.slice(0,30):[];
 b.rewards=Array.isArray(b.rewards)?b.rewards.slice(0,20):[];
 if(b.autoAttack) b.autoAttack=false;
 persist();
}
ensureRankBattleState();

const defs=[['water','Выпить достаточно воды',10],['study','Учёба 20 минут',15],['move','Физическая активность',20],['meditate','Медитация',15],['discipline','Выполнить важную задачу',15]];
const weeklyDefs=[['workouts','Провести 3 тренировки',3,35],['meditations','Провести 3 медитации',3,30],['journal','Записать 3 сделки или разбора',3,25]];
function updateStreak(){let today=dayKey(),last=data.lastActive||'';if(last!==today){let y=new Date();y.setDate(y.getDate()-1);data.streak=(last===dayKey(y))?data.streak+1:1;data.lastActive=today}}

function updateReferenceHud(){
 const put=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=String(value)};
 const n=data.level*100;
 put('refPlayerName',(data.name||'Влад').toLocaleUpperCase('ru-RU'));
 put('refLevel','УРОВЕНЬ '+String(data.level));
 put('refRank','РАНГ '+rank()+' · '+({E:'НОВИЧОК',D:'УЧЕНИК',C:'РЫЦАРЬ',B:'ЭЛИТА',A:'МАГИСТР',S:'МАСТЕР'}[rank()]));
 const xp=document.getElementById('refXp');
 if(xp)xp.innerHTML='<span>ОПЫТ</span><span>'+data.xp+' / '+n+' XP</span>';
 const fill=document.getElementById('refXpFill');
 if(fill)fill.style.width=(Math.max(0,Math.min(100,(data.xp/n)*100))*0.466)+'%';
 put('refStrength',data.strength);
 const tasks=Object.values(data.missions||{}).filter(Boolean).length+(Object.values(data.weekly||{}).reduce((a,b)=>a+(Number(b)||0),0));
 put('refTasks',tasks);
 const savings=Number(data.finance?.savings)||0;
 put('refMoney',savings>0?savings.toLocaleString('ru-RU')+' ₽':'—');
 put('refDays',data.streak||0);
}
function renderStatsScreen(){const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=String(value)};const next=data.level*100,rankNames={E:'Новичок',D:'Ученик',C:'Рыцарь',B:'Элита',A:'Магистр',S:'Мастер'};set('statsPlayerName',(data.name||'Влад').toLocaleUpperCase('ru-RU'));set('statsHeaderLevel',String(data.level).padStart(2,'0'));set('statsHeaderRank',rank());set('statStrength',data.strength);set('statEndurance',data.statEndurance);set('statAgility',data.statAgility);set('statIntellect',data.statIntellect);set('statDiscipline',data.statDiscipline);set('statsLevel',String(data.level).padStart(2,'0'));set('statsXp',`${data.xp} / ${next}`);set('statsRank',rank());set('statsRankName',rankNames[rank()]);const fill=document.getElementById('statsXpFill');if(fill)fill.style.width=Math.max(0,Math.min(100,data.xp/next*100))+'%'}
function render(){document.getElementById('playerName').textContent=data.name||'Влад';document.getElementById('rank').textContent='РАНГ '+rank();document.getElementById('level').textContent=`Уровень ${data.level} · ${data.xp} XP`;let n=data.level*100;document.getElementById('xpbar').style.width=Math.min(100,data.xp/n*100)+'%';document.getElementById('xpnext').textContent=`${data.xp} / ${n} XP до следующего уровня`;document.getElementById('dashLevel').textContent='УРОВЕНЬ '+String(data.level).padStart(2,'0');document.getElementById('dashRank').textContent='РАНГ '+rank()+' · '+({E:'НОВИЧОК',D:'УЧЕНИК',C:'РЫЦАРЬ',B:'ЭЛИТА',A:'МАГИСТР',S:'МАСТЕР'}[rank()]);document.getElementById('dashXp').innerHTML=`<span>ОПЫТ</span><span>${data.xp} / ${n} XP</span>`;document.getElementById('dashStrength').textContent=data.strength;document.getElementById('dashTasks').textContent=Object.values(data.missions||{}).filter(Boolean).length+(Object.values(data.weekly||{}).reduce((a,b)=>a+(Number(b)||0),0));const dashSavings=Number(data.finance?.savings)||0;document.getElementById('dashMoney').textContent=dashSavings>0?dashSavings.toLocaleString('ru-RU')+' ₽':'—';document.getElementById('dashDays').textContent=data.streak||0;['overviewStrength','overviewLevel','overviewXp','overviewRank','overviewRankLevel'].forEach((id)=>{const el=document.getElementById(id);if(el){const vals={overviewStrength:data.strength,overviewLevel:data.level,overviewXp:data.xp,overviewRank:rank(),overviewRankLevel:data.level};el.textContent=vals[id]}});updateReferenceHud();renderStatsScreen();['strength','streak','sessions'].forEach(k=>document.getElementById(k).textContent=data[k]);document.getElementById('medStats').textContent=`Сеансов: ${data.sessions} · Всего минут: ${data.totalMeditation}`;['income','debt','savings'].forEach(k=>document.getElementById(k).textContent=(data.finance?.[k]??0).toLocaleString('ru-RU')+' ₽');renderFinance();renderInvestments();renderMissions();renderWeekly();renderHistory();renderTrades();renderTradeStats();renderAchievements();renderDiscipline();renderGoals();renderRankScreen();renderDumbbells()}
const weekDays=['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'];
function isHabitScheduled(h,day=new Date().getDay()){return h.frequency==='daily'||(h.frequency==='weekdays'&&day>=1&&day<=5)||(h.frequency==='weekends'&&(day===0||day===6))}
function disciplineAward(bucket,id,checked){const key=dayKey();if(!data[bucket][key])data[bucket][key]={};const was=!!data[bucket][key][id];if(checked&&!was){data[bucket][key][id]=true;data.xp+=5;data.statDiscipline++;updateStreak();levelUp()}else if(!checked&&was){data[bucket][key][id]=false;data.xp=Math.max(0,data.xp-5);data.statDiscipline=Math.max(1,data.statDiscipline-1)}persist()}
function renderDiscipline(){
 const today=dayKey(),day=new Date().getDay(),routine=(data.routine||[]).filter(x=>Number(x.day)===day).sort((a,b)=>(a.time||'').localeCompare(b.time||'')),habits=(data.habits||[]).filter(h=>isHabitScheduled(h,day));
 const rc=data.routineChecks[today]||{},hc=data.habitChecks[today]||{};
 const total=routine.length+habits.length,done=routine.filter(x=>rc[x.id]).length+habits.filter(x=>hc[x.id]).length;
 document.getElementById('disciplineDone').textContent=done;document.getElementById('disciplineTotal').textContent=total;document.getElementById('disciplinePercent').textContent=(total?Math.round(done/total*100):0)+'%';
 document.getElementById('routineDay').value=String(day);
 document.getElementById('routineList').innerHTML=`<div class="disciplineDayTitle">${weekDays[day].toUpperCase()} · ПЛАН НА ДЕНЬ</div>`+(routine.length?routine.map(x=>`<div class="disciplineItem"><input type="checkbox" data-routine-check="${esc(x.id)}" ${rc[x.id]?'checked':''}><div class="itemText"><b>${esc(x.name)}</b><small>${x.time?esc(x.time)+' · ':''}+5 XP за выполнение</small></div><div class="itemActions"><button class="secondary" data-routine-delete="${esc(x.id)}" type="button">×</button></div></div>`).join(''):'<div class="empty">На этот день пока нет дел. Добавь первое выше.</div>');
 document.getElementById('habitList').innerHTML=habits.length?habits.map(x=>`<div class="disciplineItem"><input type="checkbox" data-habit-check="${esc(x.id)}" ${hc[x.id]?'checked':''}><div class="itemText"><b>${esc(x.name)}</b><small>${x.frequency==='daily'?'Каждый день':x.frequency==='weekdays'?'По будням':'По выходным'} · +5 XP за выполнение</small></div><div class="itemActions"><button class="secondary" data-habit-delete="${esc(x.id)}" type="button">×</button></div></div>`).join(''):'<div class="empty">Привычек пока нет. Добавь те, которые хочешь закрепить.</div>';
 document.querySelectorAll('[data-routine-check]').forEach(el=>el.onchange=()=>{disciplineAward('routineChecks',el.dataset.routineCheck,el.checked);render()});
 document.querySelectorAll('[data-habit-check]').forEach(el=>el.onchange=()=>{disciplineAward('habitChecks',el.dataset.habitCheck,el.checked);render()});
 document.querySelectorAll('[data-routine-delete]').forEach(el=>el.onclick=()=>{if(confirm('Удалить это дело из режима?')){data.routine=data.routine.filter(x=>x.id!==el.dataset.routineDelete);save()}});
 document.querySelectorAll('[data-habit-delete]').forEach(el=>el.onclick=()=>{if(confirm('Удалить эту привычку?')){data.habits=data.habits.filter(x=>x.id!==el.dataset.habitDelete);save()}});
}

// GOALS: saved in the existing systemData record; completion moves goals into the history list.
let goalDraftId='';
let goalDraftStages=[];
function makeGoalId(){return 'goal-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7)}
function formatGoalDate(value){if(!value)return '';const d=new Date(value+'T00:00:00');return Number.isNaN(d.getTime())?value:d.toLocaleDateString('ru-RU')}
function goalStageProgress(goal){const stages=Array.isArray(goal.stages)?goal.stages:[];const done=stages.filter(x=>x.done).length;return {total:stages.length,done,percent:stages.length?Math.round(done/stages.length*100):0}}
function renderGoals(){
 const active=(Array.isArray(data.goals)?data.goals:[]).filter(g=>!g.completed);
 const completed=(Array.isArray(data.goals)?data.goals:[]).filter(g=>g.completed).sort((a,b)=>(b.completedAt||'').localeCompare(a.completedAt||''));
 const activeHost=document.getElementById('activeGoalList'),completedHost=document.getElementById('completedGoalList');
 activeHost.innerHTML=active.length?active.map(g=>{
  const p=goalStageProgress(g),due=g.dueDate?`<div class="goal-due">СРОК: ${esc(formatGoalDate(g.dueDate))}</div>`:'';
  const stages=(g.stages||[]).map(st=>`<label class="goal-stage ${st.done?'done':''}"><input type="checkbox" data-goal-stage="${esc(g.id)}" data-stage-id="${esc(st.id)}" ${st.done?'checked':''}><span>${esc(st.title)}</span></label>`).join('');
  return `<article class="goal-card"><div class="goal-art"><img src="goal-hero.webp" alt="Персонаж с фиолетовой аурой" draggable="false"></div><div class="goal-content"><h2 class="goal-title">${esc(g.title)}</h2>${g.description?`<p class="goal-description">${esc(g.description)}</p>`:''}${due}<div class="goal-progress-line"><span>Прогресс:</span><strong>${p.done} / ${p.total}</strong></div><div class="goal-progress-track"><div class="goal-progress-bar"><i style="width:${p.percent}%"></i></div><b class="goal-percent">${p.percent}%</b></div><div class="goal-stage-list">${stages||'<div class="empty">Добавь этапы, чтобы отслеживать прогресс.</div>'}</div><div class="goal-card-actions"><button type="button" data-goal-edit="${esc(g.id)}">✎ РЕДАКТИРОВАТЬ</button><button type="button" class="danger" data-goal-delete="${esc(g.id)}">▤ УДАЛИТЬ</button></div></div></article>`;
 }).join(''):'<div class="goals-empty"><strong>ПОКА НЕТ АКТИВНЫХ ЦЕЛЕЙ</strong>Создай первую цель и разбей путь к ней на небольшие этапы.</div>';
 completedHost.innerHTML=completed.length?completed.map(g=>`<article class="goal-completed-card"><div class="goal-completed-art"><img src="goal-complete.webp" alt="Завершённый путь" draggable="false"></div><div><h3 class="goal-completed-title">${esc(g.title)}</h3>${g.description?`<p class="goal-completed-desc">${esc(g.description)}</p>`:''}<div class="goal-completed-date">✓ Выполнено: ${esc(formatGoalDate(g.completedAt||''))}</div><div class="goal-completed-actions"><button class="secondary" type="button" data-goal-restore="${esc(g.id)}">ВЕРНУТЬ</button><button class="danger" type="button" data-goal-delete="${esc(g.id)}">УДАЛИТЬ</button></div></div></article>`).join(''):'<div class="empty">Здесь появятся цели, которые ты завершишь.</div>';
 document.querySelectorAll('[data-goal-stage]').forEach(el=>el.onchange=()=>{
  const goal=data.goals.find(g=>g.id===el.dataset.goalStage);if(!goal)return;
  const stage=(goal.stages||[]).find(x=>x.id===el.dataset.stageId);if(!stage)return;
  stage.done=el.checked;
  const p=goalStageProgress(goal);
  if(p.total>0&&p.done===p.total){goal.completed=true;goal.completedAt=dayKey();document.getElementById('goalsMessage').textContent='Цель завершена и перемещена в историю!'}
  else if(goal.completed){goal.completed=false;goal.completedAt='';document.getElementById('goalsMessage').textContent='Цель возвращена в активные.'}
  else document.getElementById('goalsMessage').textContent='Прогресс цели обновлён.';
  persist();renderGoals();
 });
 document.querySelectorAll('[data-goal-edit]').forEach(b=>b.onclick=()=>openGoalEditor(b.dataset.goalEdit));
 document.querySelectorAll('[data-goal-delete]').forEach(b=>b.onclick=()=>{if(confirm('Удалить эту цель? Это действие нельзя отменить.')){data.goals=data.goals.filter(g=>g.id!==b.dataset.goalDelete);persist();renderGoals();document.getElementById('goalsMessage').textContent='Цель удалена.'}});
 document.querySelectorAll('[data-goal-restore]').forEach(b=>b.onclick=()=>{const g=data.goals.find(x=>x.id===b.dataset.goalRestore);if(!g)return;g.completed=false;g.completedAt='';persist();renderGoals();document.getElementById('goalsMessage').textContent='Цель возвращена в активные. Сними отметки с этапов, которые ещё предстоит выполнить.'});
}
let rankAutoTimer=null;
let rankSelectedBoss='weekly';
function isMainBossUnlocked(){const b=data.rankBattle;return !!(b.weekly?.defeated&&b.monthly?.defeated&&!b.main?.defeated&&rank()!=='S')}
function nextBossReset(kind){const now=new Date(),target=new Date(now);if(kind==='weekly'){const days=(8-now.getDay())%7||7;target.setDate(now.getDate()+days);target.setHours(0,0,0,0)}else{target.setMonth(now.getMonth()+1,1);target.setHours(0,0,0,0)}return target}
function countdownText(kind){const diff=Math.max(0,nextBossReset(kind).getTime()-Date.now());const hours=Math.floor(diff/3600000),days=Math.floor(hours/24),left=hours%24;return `До обновления: ${days} д. ${left} ч.`}
function renderRankCountdowns(){const w=document.getElementById('rankWeeklyTimer'),m=document.getElementById('rankMonthlyTimer');if(w)w.textContent=countdownText('weekly');if(m)m.textContent=countdownText('monthly')}
function renderBossCard(key){
 const b=data.rankBattle[key],prefix=key==='weekly'?'rankWeekly':key==='monthly'?'rankMonthly':'rankMain';
 const hp=Math.max(0,100-Math.min(3,b.hits)*34);
 const fill=document.getElementById(prefix+'Health'),percent=document.getElementById(prefix+'Percent'),attacks=document.getElementById(prefix+'Attacks');
 if(fill)fill.style.width=hp+'%';if(percent)percent.textContent=hp+'%';if(attacks)attacks.textContent=`${b.hits} / 3`;
 const status=document.getElementById(prefix+'Status');if(status)status.textContent=b.defeated?'БОСС ПОВЕРЖЕН':(key==='main'&&!isMainBossUnlocked()?'Сначала пройди еженедельное и ежемесячное испытания.':`Осталось атак: ${3-b.hits}`);
 const card=document.querySelector(`[data-boss-card="${key}"]`);if(card)card.classList.toggle('is-defeated',!!b.defeated);
 const button=document.querySelector(`[data-boss-attack="${key}"]`);if(button)button.disabled=!!b.defeated||(key==='main'&&!isMainBossUnlocked());
}
function renderRankScreen(){
 const r=rank(),idx=rankOrder.indexOf(r),next=rankOrder[Math.min(idx+1,rankOrder.length-1)];
 const set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=String(v)};
 set('rankCurrentMark',r);set('rankCurrentTitle','РАНГ '+r);set('overviewRank',r);set('overviewRankLevel',data.level);
 set('rankNextTitle',r==='S'?'МАКСИМАЛЬНЫЙ РАНГ':'Путь к рангу '+next);
 set('rankCurrentHint',r==='S'?'Ты достиг высшего ранга.': 'Победи главного босса, чтобы повысить ранг.');
 set('rankMainName',r==='S'?'Страж повержен':`Страж ранга ${next}`);
 set('rankMainNote',r==='S'?'Все ранги открыты.':'Победа открывает ранг '+next+'.');
 set('rankMainLock',r==='S'?'✓ МАКСИМАЛЬНЫЙ РАНГ':(isMainBossUnlocked()?'✦ ДОСТУПЕН':'🔒 ЗАБЛОКИРОВАНО'));
 renderBossCard('weekly');renderBossCard('monthly');renderBossCard('main');renderRankCountdowns();
 set('rankPlayerHealthText','100 / 100');const playerFill=document.getElementById('rankPlayerHealthFill');if(playerFill)playerFill.style.width='100%';
 const toggle=document.getElementById('rankAutoToggle');if(toggle)toggle.checked=!!rankAutoTimer;
 const log=document.getElementById('rankBattleLog');if(log)log.innerHTML=data.rankBattle.log.length?data.rankBattle.log.slice(0,8).map(x=>`<div class="rank-log-item">${esc(x)}</div>`).join(''):'Сражений пока нет.';
 const rewards=document.getElementById('rankRewards');if(rewards)rewards.innerHTML=data.rankBattle.rewards.length?data.rankBattle.rewards.slice(0,6).map(x=>`<div class="rank-reward-item">✦ ${esc(x)}</div>`).join(''):'Победи главного босса, чтобы открыть следующий ранг.';
}
function addRankLog(message){const log=data.rankBattle.log;log.unshift(`${new Date().toLocaleDateString('ru-RU')} · ${message}`);data.rankBattle.log=log.slice(0,30)}
function addRankReward(message){const rewards=data.rankBattle.rewards;rewards.unshift(message);data.rankBattle.rewards=rewards.slice(0,20)}
function stopRankAutoAttack(){if(rankAutoTimer){clearInterval(rankAutoTimer);rankAutoTimer=null}const toggle=document.getElementById('rankAutoToggle');if(toggle)toggle.checked=false}
function performRankAttack(key){
 const b=data.rankBattle;
 if(key==='main'&&!isMainBossUnlocked()){document.getElementById('rankMessage').textContent='Главный босс пока заблокирован. Сначала победи еженедельного и ежемесячного боссов.';return false}
 if(!b[key]||b[key].defeated)return false;
 b[key].hits=Math.min(3,b[key].hits+1);
 const labels={weekly:'Еженедельный босс',monthly:'Ежемесячный босс',main:'Главный босс'};
 addRankLog(`${labels[key]}: атака ${b[key].hits} / 3`);
 if(b[key].hits>=3){
  b[key].defeated=true;addRankLog(`${labels[key]} повержен.`);
  if(key==='weekly')addRankReward('Еженедельное испытание завершено.');
  if(key==='monthly')addRankReward('Ежемесячное испытание завершено.');
  if(key==='main'){
   const before=rank(),i=rankOrder.indexOf(before),next=rankOrder[Math.min(i+1,rankOrder.length-1)];
   if(next!==before){data.rankProgress=next;addRankReward('Открыт новый ранг: '+next);addRankLog(`Ранг повышен: ${before} → ${next}.`);b.weekly=freshBossState();b.monthly=freshBossState();b.main=freshBossState();b.weekKey=weekKey();b.monthKey=monthKey();}
  }
  document.getElementById('rankMessage').textContent=key==='main'?(rank()==='S'?'Достигнут максимальный ранг S!':'Победа! Открыт ранг '+rank()+'!'):'Босс повержен! Испытание засчитано.';
  if(rankAutoTimer)stopRankAutoAttack();
 }else document.getElementById('rankMessage').textContent=`Атака выполнена: ${b[key].hits} / 3.`;
 persist();render();return true;
}
function startRankAutoAttack(){
 if(rankAutoTimer)clearInterval(rankAutoTimer);
 if(!['weekly','monthly','main'].includes(rankSelectedBoss)||data.rankBattle[rankSelectedBoss].defeated)rankSelectedBoss='weekly';
 if(rankSelectedBoss==='main'&&!isMainBossUnlocked())rankSelectedBoss=data.rankBattle.weekly.defeated?'monthly':'weekly';
 rankAutoTimer=setInterval(()=>{
  if(!document.getElementById('playerRank')?.classList.contains('active')){stopRankAutoAttack();return}
  const ok=performRankAttack(rankSelectedBoss);
  if(!ok||data.rankBattle[rankSelectedBoss].defeated)stopRankAutoAttack();
 },2500);
 const toggle=document.getElementById('rankAutoToggle');if(toggle)toggle.checked=true;
 document.getElementById('rankMessage').textContent='Автоматическая атака включена: '+({weekly:'еженедельный босс',monthly:'ежемесячный босс',main:'главный босс'}[rankSelectedBoss])+'.';
}
document.querySelectorAll('[data-boss-attack]').forEach(button=>button.addEventListener('click',()=>{rankSelectedBoss=button.dataset.bossAttack;performRankAttack(rankSelectedBoss)}));
document.getElementById('rankAutoToggle').addEventListener('change',e=>{if(e.target.checked)startRankAutoAttack();else stopRankAutoAttack()});
setInterval(renderRankCountdowns,60000);

function renderGoalStageEditor(){
 const host=document.getElementById('goalStageEditor');
 host.innerHTML=goalDraftStages.map((st,i)=>`<div class="goal-stage-edit-row"><b>${i+1}</b><input type="text" maxlength="100" data-goal-draft="${esc(st.id)}" value="${esc(st.title)}" placeholder="Название этапа"><button type="button" data-goal-up="${esc(st.id)}" aria-label="Переместить выше" ${i===0?'disabled':''}>↑</button><button type="button" data-goal-down="${esc(st.id)}" aria-label="Переместить ниже" ${i===goalDraftStages.length-1?'disabled':''}>↓</button><button type="button" data-goal-remove-stage="${esc(st.id)}" aria-label="Удалить этап">×</button></div>`).join('');
 host.querySelectorAll('[data-goal-draft]').forEach(input=>input.oninput=()=>{const st=goalDraftStages.find(x=>x.id===input.dataset.goalDraft);if(st)st.title=input.value});
 host.querySelectorAll('[data-goal-up]').forEach(btn=>btn.onclick=()=>moveGoalDraftStage(btn.dataset.goalUp,-1));
 host.querySelectorAll('[data-goal-down]').forEach(btn=>btn.onclick=()=>moveGoalDraftStage(btn.dataset.goalDown,1));
 host.querySelectorAll('[data-goal-remove-stage]').forEach(btn=>btn.onclick=()=>{goalDraftStages=goalDraftStages.filter(x=>x.id!==btn.dataset.goalRemoveStage);renderGoalStageEditor()});
}
function moveGoalDraftStage(id,delta){const i=goalDraftStages.findIndex(x=>x.id===id),j=i+delta;if(i<0||j<0||j>=goalDraftStages.length)return;[goalDraftStages[i],goalDraftStages[j]]=[goalDraftStages[j],goalDraftStages[i]];renderGoalStageEditor()}
function openGoalEditor(id=''){
 goalDraftId=id;const g=id?data.goals.find(x=>x.id===id):null;
 if(id&&!g)return;
 document.getElementById('goalEditorTitle').textContent=g?'РЕДАКТИРОВАТЬ ЦЕЛЬ':'НОВАЯ ЦЕЛЬ';
 document.getElementById('goalTitleInput').value=g?.title||'';
 document.getElementById('goalDescriptionInput').value=g?.description||'';
 document.getElementById('goalDueInput').value=g?.dueDate||'';
 goalDraftStages=g?(g.stages||[]).map(x=>({...x})): [{id:makeGoalId(),title:'',done:false}];
 document.getElementById('goalEditorMessage').textContent='';
 renderGoalStageEditor();
 const editor=document.getElementById('goalEditor');editor.hidden=false;editor.scrollIntoView({behavior:'smooth',block:'start'});
}
document.getElementById('newGoalBtn').onclick=()=>openGoalEditor();
document.getElementById('addGoalStage').onclick=()=>{
 const name=document.getElementById('goalStageInput').value.trim();
 if(!name){document.getElementById('goalEditorMessage').textContent='Сначала введи название нового этапа.';return}
 goalDraftStages.push({id:makeGoalId(),title:name,done:false});document.getElementById('goalStageInput').value='';document.getElementById('goalEditorMessage').textContent='Этап добавлен.';renderGoalStageEditor();
};
document.getElementById('goalForm').onsubmit=e=>{
 e.preventDefault();const title=document.getElementById('goalTitleInput').value.trim();
 if(!title){document.getElementById('goalEditorMessage').textContent='Укажи название цели.';return}
 const stages=goalDraftStages.map(st=>({...st,title:String(st.title||'').trim()})).filter(st=>st.title);
 if(!stages.length){document.getElementById('goalEditorMessage').textContent='Добавь хотя бы один этап.';return}
 const description=document.getElementById('goalDescriptionInput').value.trim(),dueDate=document.getElementById('goalDueInput').value;
 if(goalDraftId){const g=data.goals.find(x=>x.id===goalDraftId);if(!g)return;g.title=title;g.description=description;g.dueDate=dueDate;g.stages=stages;const progress=goalStageProgress(g);if(progress.total>0&&progress.done===progress.total){g.completed=true;g.completedAt=dayKey()}}
 else {if(!Array.isArray(data.goals))data.goals=[];data.goals.push({id:makeGoalId(),title,description,dueDate,stages,createdAt:dayKey(),completed:false,completedAt:''})} 
 if(persist()){document.getElementById('goalEditor').hidden=true;goalDraftId='';goalDraftStages=[];renderGoals();document.getElementById('goalsMessage').textContent='Цель сохранена.'}
};
document.getElementById('cancelGoalBtn').onclick=()=>{document.getElementById('goalEditor').hidden=true;goalDraftId='';goalDraftStages=[];document.getElementById('goalEditorMessage').textContent=''};

document.getElementById('addRoutine').onclick=()=>{const name=document.getElementById('routineName').value.trim();if(!name){document.getElementById('routineMsg').textContent='Напиши название дела.';return}data.routine.push({id:String(Date.now()),name,day:Number(document.getElementById('routineDay').value),time:document.getElementById('routineTime').value||''});document.getElementById('routineName').value='';document.getElementById('routineTime').value='';save();document.getElementById('routineMsg').textContent='Дело добавлено в твой режим.'};
document.getElementById('addHabit').onclick=()=>{const name=document.getElementById('habitName').value.trim();if(!name){document.getElementById('habitMsg').textContent='Напиши название привычки.';return}data.habits.push({id:String(Date.now()),name,frequency:document.getElementById('habitFrequency').value,created:dayKey()});document.getElementById('habitName').value='';save();document.getElementById('habitMsg').textContent='Привычка добавлена.'};
function renderMissions(){let today=dayKey();if(data.missionDate!==today){data.missionDate=today;data.missions={};persist()}document.getElementById('missionList').innerHTML=defs.map(([id,name,xp])=>`<div class="mission"><label><input type="checkbox" data-m="${id}" ${data.missions[id]?'checked':''}><span>${name}</span></label><span class="pill">+${xp} XP</span></div>`).join('');document.querySelectorAll('[data-m]').forEach(el=>el.onchange=()=>{let m=defs.find(x=>x[0]===el.dataset.m);if(el.checked&&!data.missions[el.dataset.m]){data.missions[el.dataset.m]=true;data.xp+=m[2];if(el.dataset.m==='study')data.statIntellect++;if(el.dataset.m==='discipline')data.statDiscipline++;updateStreak();levelUp()}else if(!el.checked&&data.missions[el.dataset.m]){data.missions[el.dataset.m]=false;data.xp=Math.max(0,data.xp-m[2]);if(el.dataset.m==='study')data.statIntellect=Math.max(1,data.statIntellect-1);if(el.dataset.m==='discipline')data.statDiscipline=Math.max(1,data.statDiscipline-1)}save()})}
function renderWeekly(){let wk=weekKey();if(data.weeklyDate!==wk){data.weeklyDate=wk;data.weekly={};persist()}document.getElementById('weeklyList').innerHTML=weeklyDefs.map(([id,name,target,xp])=>{let count=Number(data.weekly[id])||0;return `<div class="mission"><span>${name}<br><span class="small">${Math.min(count,target)} / ${target}</span></span><span><button class="secondary" data-week="${id}" ${count>=target?'disabled':''}>+1</button> <span class="pill">+${xp} XP</span></span></div>`}).join('');document.querySelectorAll('[data-week]').forEach(b=>b.onclick=()=>{let d=weeklyDefs.find(x=>x[0]===b.dataset.week);let before=Number(data.weekly[d[0]])||0;if(before<d[2]){data.weekly[d[0]]=before+1;if(before+1===d[2]){data.xp+=d[3];levelUp();document.getElementById('backupMsg').textContent='Недельное задание выполнено!'}updateStreak();save()}})}
const dumbbellGroups=[
 {id:'shoulders',name:'ПЛЕЧИ',subtitle:'Развитие плеч и контроль движения',symbol:'◈',exercises:[
  {id:'front_raise',name:'Подъём гантелей перед собой',target:30,sets:3,reps:10,unit:'повт.',desc:'Поднимай гантели перед собой до уровня плеч, затем медленно опускай.'},
  {id:'lateral_raise',name:'Махи гантелями в стороны',target:30,sets:3,reps:10,unit:'повт.',desc:'Поднимай руки в стороны до уровня плеч, не раскачивая корпус.'},
  {id:'rear_delt_fly',name:'Разведения гантелей в наклоне',target:30,sets:3,reps:10,unit:'повт.',desc:'Наклони корпус вперёд и разводи руки в стороны, тренируя заднюю часть плеч.'}
 ]},
 {id:'back',name:'СПИНА',subtitle:'Ширина, толщина и сила спины',symbol:'♜',exercises:[
  {id:'bent_row',name:'Тяга гантелей в наклоне',target:30,sets:3,reps:10,unit:'повт.',desc:'Наклони корпус и тяни гантели к поясу, сводя лопатки.'},
  {id:'one_arm_row',name:'Тяга одной гантели к поясу',target:30,sets:3,reps:10,unit:'повт.',desc:'Опирайся одной рукой на устойчивую опору и тяни гантель другой рукой к тазу.'},
  {id:'pullover',name:'Пуловер с гантелью',target:30,sets:3,reps:10,unit:'повт.',desc:'Лёжа на полу или скамье, плавно опускай гантель за голову и возвращай обратно.'},
  {id:'shrugs',name:'Шраги с гантелями',target:30,sets:3,reps:10,unit:'повт.',desc:'Поднимай плечи вверх, удерживая руки прямыми. Не вращай плечами.'},
  {id:'romanian_deadlift',name:'Румынская тяга с гантелями',target:30,sets:3,reps:10,unit:'повт.',desc:'Отводи таз назад, слегка сгибая колени. Сохраняй нейтральное положение спины.'},
  {id:'external_rotation',name:'Внешняя ротация плеч с гантелями',target:30,sets:3,reps:10,unit:'повт.',desc:'Держи локти возле корпуса и плавно поворачивай предплечья наружу с лёгким весом.'}
 ]},
 {id:'arms',name:'РУКИ',subtitle:'Бицепс, трицепс и предплечья',symbol:'✦',exercises:[
  {id:'biceps_curl',name:'Сгибание рук с гантелями на бицепс',target:30,sets:3,reps:10,unit:'повт.',desc:'Сгибай руки в локтях, поднимая гантели к плечам. Не раскачивай корпус.'},
  {id:'overhead_triceps',name:'Разгибание рук с гантелью из-за головы',target:30,sets:3,reps:10,unit:'повт.',desc:'Держи гантель над головой и разгибай руки, не разводя локти широко.'},
  {id:'hammer_curl',name:'Молотковые сгибания',target:30,sets:3,reps:10,unit:'повт.',desc:'Поднимай гантели, сохраняя ладони обращёнными друг к другу.'},
  {id:'wrist_curl',name:'Сгибание кистей с гантелями',target:30,sets:3,reps:10,unit:'повт.',desc:'Удерживая предплечья на опоре, сгибай кисти вверх и медленно опускай.'}
 ]},
 {id:'chest',name:'ГРУДЬ',subtitle:'Сила и развитие грудных мышц',symbol:'⬡',exercises:[
  {id:'floor_press',name:'Жим гантелей лёжа на полу',target:30,sets:3,reps:10,unit:'повт.',desc:'Ляг на пол, согни руки и выжимай гантели вверх. Опускай локти до лёгкого касания пола.'},
  {id:'close_grip_press',name:'Жим гантелей узким хватом',target:30,sets:3,reps:10,unit:'повт.',desc:'Держи гантели близко друг к другу и выжимай вверх, сохраняя локти рядом с корпусом.'},
  {id:'alternating_press',name:'Попеременный жим гантелей',target:30,sets:3,reps:10,unit:'повт.',desc:'Выжимай сначала одну гантель, затем другую. Удерживай корпус неподвижно.'}
 ]},
 {id:'abs',name:'ПРЕСС',subtitle:'Мышцы живота и сила корпуса',symbol:'◎',exercises:[
  {id:'weighted_crunch',name:'Скручивания с гантелью',target:30,sets:3,reps:10,unit:'повт.',desc:'Держи лёгкую гантель у груди и плавно поднимай плечи, напрягая пресс.'},
  {id:'lying_leg_raise',name:'Подъём ног лёжа',target:30,sets:3,reps:10,unit:'повт.',desc:'Лёжа на спине, поднимай ноги, контролируя движение и не прогибая поясницу.'},
  {id:'russian_twist',name:'Русские скручивания с гантелью',target:60,sets:3,reps:10,unit:'повт.',desc:'Слегка отклонись назад и поворачивай корпус вправо и влево. 10 повторений на каждую сторону в подходе.'},
  {id:'plank',name:'Планка',target:90,sets:3,reps:30,unit:'сек.',step:5,desc:'Удерживай корпус ровным, напрягай пресс и не опускай таз. Всего 3 подхода по 30 секунд.'}
 ]},
 {id:'legs',name:'НОГИ',subtitle:'Сила ног и устойчивость',symbol:'⬟',exercises:[
  {id:'dumbbell_squat',name:'Приседания с гантелями',target:30,sets:3,reps:10,unit:'повт.',desc:'Держи гантели по бокам и приседай, сохраняя спину ровной.'},
  {id:'reverse_lunge',name:'Выпады назад с гантелями',target:60,sets:3,reps:10,unit:'повт.',desc:'Делай шаг назад, опускай колено к полу и возвращайся. 10 повторений на каждую ногу.'},
  {id:'sumo_squat',name:'Приседания сумо с гантелью',target:30,sets:3,reps:10,unit:'повт.',desc:'Поставь ноги шире плеч, разверни носки наружу и приседай.'},
  {id:'calf_raise',name:'Подъёмы на носки с гантелями',target:30,sets:3,reps:10,unit:'повт.',desc:'Поднимай пятки вверх, задерживайся на секунду и медленно опускай.'},
  {id:'glute_bridge',name:'Ягодичный мост с гантелью',target:30,sets:3,reps:10,unit:'повт.',desc:'Лёжа на спине, размести лёгкую гантель на тазу и поднимай бёдра.'},
  {id:'step_up',name:'Зашагивания на возвышение с гантелями',target:60,sets:3,reps:10,unit:'повт.',desc:'Поочерёдно поднимайся на устойчивую невысокую платформу. 10 повторений на каждую ногу.'}
 ]}
];
let activeDumbbellGroup='';
function dumbbellGroupProgress(group){const saved=data.dumbbellProgress[group.id]||{};let done=0,total=0;group.exercises.forEach(ex=>{done+=Math.min(ex.target,Math.max(0,Number(saved[ex.id])||0));total+=ex.target});return {done,total,percent:total?Math.round(done/total*100):0}}
function renderDumbbells(){
 const menu=document.getElementById('dumbbellGroupMenu'),detail=document.getElementById('dumbbellGroupDetail');if(!menu||!detail)return;
 const globalDone=dumbbellGroups.reduce((sum,g)=>sum+dumbbellGroupProgress(g).done,0),globalTotal=dumbbellGroups.reduce((sum,g)=>sum+dumbbellGroupProgress(g).total,0),tileProgress=document.getElementById('trainingDumbbellProgress');if(tileProgress)tileProgress.textContent=(globalTotal?Math.round(globalDone/globalTotal*100):0)+'%';
 menu.hidden=!!activeDumbbellGroup;detail.hidden=!activeDumbbellGroup;
 menu.innerHTML=dumbbellGroups.map(g=>{const p=dumbbellGroupProgress(g);return `<button type="button" class="db-group-tile" data-dumbbell-group="${g.id}"><span class="db-group-top"><span class="db-group-symbol">${g.symbol}</span><span class="db-group-arrow">›</span></span><strong>${g.name}</strong><small>${g.exercises.length} упражнений · ${p.percent}%</small><span class="db-group-progress"><i style="width:${p.percent}%"></i></span></button>`}).join('');
 const group=dumbbellGroups.find(g=>g.id===activeDumbbellGroup);if(!group){detail.innerHTML='';return}
 const saved=data.dumbbellProgress[group.id]||{};const p=dumbbellGroupProgress(group);
 const exerciseCards=group.exercises.map((ex,i)=>{const count=Math.min(ex.target,Math.max(0,Number(saved[ex.id])||0)),percent=Math.round(count/ex.target*100),step=ex.step||1,unit=ex.unit==='сек.'?'сек.':'повт.',counterLabel=ex.unit==='сек.'?'Выполнено времени':'Выполнено повторений';
  return `<article class="db-exercise-card"><div class="db-exercise-head"><span class="db-exercise-number">${i+1}</span><div class="db-exercise-title"><h3>${ex.name}</h3><p>${ex.desc}</p></div><span class="db-exercise-target">${ex.sets} × ${ex.reps}${ex.unit==='сек.'?' сек.':''}</span></div><div class="db-exercise-progress"><span>${counterLabel}</span><strong>${count} / ${ex.target} ${unit}</strong></div><div class="db-exercise-track"><i style="width:${percent}%"></i></div><div class="db-counter-row"><span>${count>=ex.target?'УПРАЖНЕНИЕ ВЫПОЛНЕНО':(ex.unit==='сек.'?'Шаг счётчика: 5 секунд':'Отмечай каждое выполненное повторение')}</span><button type="button" class="db-counter-btn" data-dumbbell-change="${ex.id}" data-delta="-${step}" aria-label="Уменьшить счётчик" ${count<=0?'disabled':''}>−</button><button type="button" class="db-counter-btn" data-dumbbell-change="${ex.id}" data-delta="${step}" aria-label="Увеличить счётчик" ${count>=ex.target?'disabled':''}>+</button></div></article>`;
 }).join('');
 const latest=(data.dumbbellHistory||[]).filter(x=>x.group===group.id).slice(-4).reverse();
 detail.innerHTML=`<div class="db-detail-top"><button class="db-detail-back" type="button" data-dumbbell-back>← ГРУППЫ</button><div class="db-detail-heading"><h2>${group.name}</h2><p>${group.subtitle}</p></div></div><div class="db-summary"><div class="db-summary-row"><span>ПРОГРЕСС ГРУППЫ</span><b>${p.done} / ${p.total} · ${p.percent}%</b></div><div class="db-summary-track"><i style="width:${p.percent}%"></i></div><div class="small" style="margin-top:7px">Заверши все упражнения группы, чтобы сохранить тренировку и получить +25 XP и Сила +1.</div></div><div class="db-exercise-list">${exerciseCards}</div><div class="db-save-row"><button type="button" class="db-save-btn" data-dumbbell-save>СОХРАНИТЬ ТРЕНИРОВКУ</button><button type="button" class="db-clear-btn" data-dumbbell-clear>СБРОС</button></div><div class="db-message" id="dumbbellMessage" aria-live="polite"></div><div class="db-history"><h3>ИСТОРИЯ · ${group.name}</h3>${latest.length?latest.map(x=>`<div class="db-history-item"><span>${esc(x.date)} · ${esc(x.summary||(`${x.total} повторений`))}</span><b>+25 XP</b></div>`).join(''):'<div class="small">Сохранённых тренировок пока нет.</div>'}</div>`;
}
function handleDumbbellAction(event){
 const groupButton=event.target.closest('[data-dumbbell-group]');if(groupButton){activeDumbbellGroup=groupButton.dataset.dumbbellGroup;renderDumbbells();return}
 if(event.target.closest('[data-dumbbell-back]')){activeDumbbellGroup='';renderDumbbells();return}
 const change=event.target.closest('[data-dumbbell-change]');
 if(change){const group=dumbbellGroups.find(g=>g.id===activeDumbbellGroup);if(!group)return;const ex=group.exercises.find(x=>x.id===change.dataset.dumbbellChange);if(!ex)return;data.dumbbellProgress[group.id]=data.dumbbellProgress[group.id]||{};const before=Math.max(0,Number(data.dumbbellProgress[group.id][ex.id])||0),delta=Number(change.dataset.delta)||0;data.dumbbellProgress[group.id][ex.id]=Math.max(0,Math.min(ex.target,before+delta));persist();renderDumbbells();return}
 if(event.target.closest('[data-dumbbell-clear]')){const group=dumbbellGroups.find(g=>g.id===activeDumbbellGroup);if(!group)return;if(!confirm('Сбросить счётчики этой группы мышц?'))return;data.dumbbellProgress[group.id]={};persist();renderDumbbells();return}
 if(event.target.closest('[data-dumbbell-save]')){const group=dumbbellGroups.find(g=>g.id===activeDumbbellGroup);if(!group)return;const saved=data.dumbbellProgress[group.id]||{};const details=group.exercises.map(ex=>({name:ex.name,done:Math.min(ex.target,Math.max(0,Number(saved[ex.id])||0)),target:ex.target,unit:ex.unit})).filter(x=>x.done>0);const total=details.reduce((sum,x)=>sum+x.done,0);if(!total){const msg=document.getElementById('dumbbellMessage');if(msg)msg.textContent='Сначала отметь выполненные повторения или секунды.';return}
  const completeCount=group.exercises.filter(ex=>(Number(saved[ex.id])||0)>=ex.target).length;
  if(completeCount!==group.exercises.length){const msg=document.getElementById('dumbbellMessage');if(msg)msg.textContent=`Чтобы завершить тренировку, выполни все упражнения: ${completeCount} / ${group.exercises.length} завершено.`;return}
  const repsTotal=details.filter(x=>x.unit!=='сек.').reduce((sum,x)=>sum+x.done,0),secondsTotal=details.filter(x=>x.unit==='сек.').reduce((sum,x)=>sum+x.done,0);
  const summary=secondsTotal?`${repsTotal} повторений + ${secondsTotal} сек.`:`${repsTotal} повторений`;
  const date=new Date().toLocaleDateString('ru-RU');data.dumbbellHistory.push({date,group:group.id,groupName:group.name,total,summary,details});if(data.dumbbellHistory.length>100)data.dumbbellHistory=data.dumbbellHistory.slice(-100);data.workouts.push({date,total,details:details.map(x=>({name:x.name,sets:3,reps:x.done,unit:x.unit})),type:'dumbbells',group:group.name});data.xp+=25;data.strength++;updateStreak();levelUp();data.dumbbellProgress[group.id]={};persist();render();const msg=document.getElementById('dumbbellMessage');if(msg)msg.textContent='Тренировка сохранена! +25 XP · Сила +1';return}
}
document.getElementById('dumbbellRoot').addEventListener('click',handleDumbbellAction);

const exercises=[['Подтягивания прямым хватом','повт.'],['Подтягивания обратным хватом','повт.'],['Подтягивания широким хватом','повт.'],['Вис на турнике','сек.'],['Подъём коленей в висе','повт.']];
function renderExercises(){document.getElementById('exercises').innerHTML=exercises.map((e,i)=>`<div class="exercise"><span>${e[0]} <span class="small">${e[1]}</span></span><input type="number" min="0" id="sets${i}" placeholder="Подходы"><input type="number" min="0" id="reps${i}" placeholder="${e[1]}"></div>`).join('')}
function renderHistory(){let a=data.workouts||[];document.getElementById('history').innerHTML=a.length?a.slice(-8).reverse().map(w=>`<div class="historyItem"><span><b>${w.date}</b><br>${w.total} повторений/секунд</span><span class="pill">+25 XP</span></div>`).join(''):'Пока тренировок нет'}
const panelNames={playerStats:'СТАТЫ',playerSkills:'НАВЫКИ',playerGoals:'ЦЕЛИ',playerRank:'РАНГ',discipline:'ДИСЦИПЛИНА',learning:'ОБУЧЕНИЕ',missions:'ЗАДАНИЯ',trader:'ТРЕЙДИНГ',tradeai:'AI TRADING',training:'ТРЕНИРОВКИ',workoutTurnik:'ТУРНИК',workoutDumbbells:'ГАНТЕЛИ',workoutRunning:'БЕГ',workoutBodyweight:'УПРАЖНЕНИЯ С ТЕЛОМ',meditation:'МЕДИТАЦИЯ',finance:'ФИНАНСЫ',penalties:'ШТРАФЫ',achievements:'ДОСТИЖЕНИЯ'};
document.querySelectorAll('.panel:not(#profileOverview)').forEach(panel=>{
 if(panel.id==='playerStats')return;
 const title=panelNames[panel.id]||'РАЗДЕЛ';
 panel.insertAdjacentHTML('afterbegin',`<div class="backBar"><button class="backBtn" type="button" data-tab="overview"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M10 12h11"/></svg> НАЗАД</button><span class="backTitle">${title}</span></div>`);
 panel.classList.remove('active');
});
function navigateTo(tab){
 if(tab!=='playerRank')stopRankAutoAttack();
 const dashboard=document.querySelector('.dashboard');
 const panels=[...document.querySelectorAll('.panel')];
 if(tab==='overview'){
  dashboard.classList.remove('hidden');
  panels.forEach(p=>p.classList.remove('active'));
  dashboard.scrollIntoView({behavior:'smooth',block:'start'});
  return;
 }
 const target=document.getElementById(tab);
 if(!target)return;
 dashboard.classList.add('hidden');
 panels.forEach(p=>p.classList.toggle('active',p===target));
 if(tab==='playerRank')renderRankScreen();
 if(tab==='training'){document.getElementById('trainingStatStrength').textContent=String(data.strength||1);document.getElementById('trainingStatEndurance').textContent=String(data.statEndurance||1);document.getElementById('trainingStatIntellect').textContent=String(data.statIntellect||1);document.getElementById('trainingPullupProgress').textContent=(data.workouts&&data.workouts.length?'АКТИВНО':'0%');document.getElementById('trainingMeditationProgress').textContent=(data.totalMeditation?Math.min(100,Math.round(data.totalMeditation/60))+'%':'0%')}
 target.scrollIntoView({behavior:'smooth',block:'start'});
}
document.querySelectorAll('[data-skill]').forEach(b=>b.addEventListener('click',()=>{const box=document.getElementById('skillDetail');document.getElementById('skillDetailTitle').textContent=b.dataset.skill;document.getElementById('skillDetailText').textContent=b.dataset.desc+(b.classList.contains('locked')?' Навык пока закрыт.':'');box.hidden=false;box.scrollIntoView({behavior:'smooth',block:'nearest'})}));document.getElementById('skillDetailClose').onclick=()=>{document.getElementById('skillDetail').hidden=true};
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>navigateTo(b.dataset.tab)));
let remaining=300,full=300,timer=null;function fmt(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}function draw(){document.getElementById('clock').textContent=fmt(remaining);document.getElementById('ring').style.setProperty('--progress',(full-remaining)/full*100+'%')}function stop(){if(timer){clearInterval(timer);timer=null}}
document.getElementById('duration').onchange=e=>{stop();full=remaining=+e.target.value*60;draw();document.getElementById('medMsg').textContent=''};
document.getElementById('start').onclick=()=>{if(timer||remaining===0)return;timer=setInterval(()=>{remaining--;draw();if(remaining<=0){stop();data.sessions++;data.totalMeditation+=full/60;data.xp+=20;updateStreak();levelUp();save();document.getElementById('medMsg').textContent='Сеанс завершён. +20 XP'}},1000)};
document.getElementById('pause').onclick=stop;document.getElementById('reset').onclick=()=>{stop();remaining=full;draw();document.getElementById('medMsg').textContent='Таймер сброшен'};
document.getElementById('saveWorkout').onclick=()=>{let total=0,details=[];exercises.forEach((e,i)=>{let s=+(document.getElementById('sets'+i).value||0),r=+(document.getElementById('reps'+i).value||0);if(s>0&&r>0){total+=s*r;details.push({name:e[0],sets:s,reps:r,unit:e[1]})}});if(!total){document.getElementById('workMsg').textContent='Добавь хотя бы одно упражнение.';return}data.workouts.push({date:new Date().toLocaleDateString('ru-RU'),total,details});data.xp+=25;data.statAgility++;updateStreak();levelUp();save();document.getElementById('workMsg').textContent='Тренировка сохранена: +25 XP · Ловкость +1'};
document.getElementById('clearWorkout').onclick=()=>{exercises.forEach((e,i)=>{document.getElementById('sets'+i).value='';document.getElementById('reps'+i).value=''});document.getElementById('workMsg').textContent='Поля очищены'};
function tradeStats(){let a=data.trades||[],wins=a.filter(t=>Number(t.pnl)>0).length,sum=a.reduce((s,t)=>s+(Number(t.pnl)||0),0);document.getElementById('tradeCount').textContent=a.length;document.getElementById('winRate').textContent=(a.length?Math.round(wins/a.length*100):0)+'%';let el=document.getElementById('netPnl');el.textContent=sum.toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽';el.className=sum>0?'positive':sum<0?'negative':''}
function renderTradeStats(){tradeStats()}
function renderTrades(){let f=document.getElementById('tradeFilter').value;let a=[...(data.trades||[])].filter(t=>f==='Все'||t.market===f).sort((x,y)=>(y.date||'').localeCompare(x.date||''));document.getElementById('tradeHistory').innerHTML=a.length?a.map(t=>`<div class="trade"><div class="meta">${t.image?`<img class="thumb" src="${t.image}" alt="График">`:''}<strong>${esc(t.asset||'Без названия')} · ${esc(t.side||'')}</strong><span class="tag">${esc(t.market||'')}</span><span class="mini">${esc(t.date||'')} · ${esc(t.strategy||'Без стратегии')}</span><div class="${Number(t.pnl)>0?'positive':Number(t.pnl)<0?'negative':''}"><b>${Number(t.pnl||0).toLocaleString('ru-RU',{maximumFractionDigits:2})} ₽</b>${t.percent!==null&&t.percent!==undefined?` · ${Number(t.percent).toFixed(2)}% по движению цены`:''}</div></div><div class="tradeActions"><button class="secondary" data-edit="${t.id}">Изм.</button><button class="danger" data-del="${t.id}">×</button></div></div>`).join(''):'<div class="empty">Сделок пока нет. Добавь первую запись выше.</div>';document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editTrade(b.dataset.edit));document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('Удалить эту сделку?')){data.trades=data.trades.filter(t=>t.id!==b.dataset.del);save()}})}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
let pendingImage='';
document.getElementById('chartImage').onchange=async e=>{let f=e.target.files[0];if(!f)return;if(f.size>8*1024*1024){alert('Выбери изображение меньше 8 МБ.');e.target.value='';return}pendingImage=await compressImage(f);document.getElementById('imagePreview').textContent='Скриншот добавлен к сделке.'};
function compressImage(file){return new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>{let im=new Image();im.onload=()=>{let c=document.createElement('canvas'),scale=Math.min(1,900/Math.max(im.width,im.height));c.width=Math.round(im.width*scale);c.height=Math.round(im.height*scale);c.getContext('2d').drawImage(im,0,0,c.width,c.height);resolve(c.toDataURL('image/jpeg',.68))};im.onerror=reject;im.src=r.result};r.onerror=reject;r.readAsDataURL(file)})}
function clearTradeForm(){['tradeId','asset','pnl','entry','exit','strategy','reason','review'].forEach(id=>document.getElementById(id).value='');document.getElementById('market').value='Форекс';document.getElementById('side').value='BUY';document.getElementById('tradeDate').value=dayKey();document.getElementById('chartImage').value='';document.getElementById('imagePreview').textContent='';pendingImage='';document.getElementById('tradeFormTitle').textContent='НОВАЯ СДЕЛКА';document.getElementById('saveTrade').textContent='Сохранить сделку'}
function editTrade(id){let t=data.trades.find(x=>x.id===id);if(!t)return;document.getElementById('tradeId').value=t.id;document.getElementById('market').value=t.market;document.getElementById('asset').value=t.asset;document.getElementById('side').value=t.side;document.getElementById('pnl').value=t.pnl;document.getElementById('entry').value=t.entry||'';document.getElementById('exit').value=t.exit||'';document.getElementById('strategy').value=t.strategy||'';document.getElementById('tradeDate').value=t.date||dayKey();document.getElementById('reason').value=t.reason||'';document.getElementById('review').value=t.review||'';pendingImage=t.image||'';document.getElementById('imagePreview').textContent=pendingImage?'Скриншот уже прикреплён.':'';document.getElementById('tradeFormTitle').textContent='РЕДАКТИРОВАТЬ СДЕЛКУ';document.getElementById('saveTrade').textContent='Сохранить изменения';document.getElementById('trader').scrollIntoView({behavior:'smooth'})}
document.getElementById('saveTrade').onclick=()=>{let id=document.getElementById('tradeId').value;let t={id:id||String(Date.now()),market:document.getElementById('market').value,asset:document.getElementById('asset').value.trim(),side:document.getElementById('side').value,pnl:Number(document.getElementById('pnl').value)||0,entry:document.getElementById('entry').value,exit:document.getElementById('exit').value,percent:(Number(document.getElementById('entry').value)>0&&document.getElementById('exit').value!==''?((Number(document.getElementById('side').value==='BUY'?'1':'-1')*(Number(document.getElementById('exit').value)-Number(document.getElementById('entry').value))/Number(document.getElementById('entry').value))*100):null),strategy:document.getElementById('strategy').value.trim(),date:document.getElementById('tradeDate').value||dayKey(),reason:document.getElementById('reason').value.trim(),review:document.getElementById('review').value.trim(),image:pendingImage};if(!t.asset){document.getElementById('tradeMsg').textContent='Укажи актив или тикер.';return}if(!document.getElementById('pnl').value){document.getElementById('tradeMsg').textContent='Укажи результат сделки в рублях (можно 0).';return}if(id){let i=data.trades.findIndex(x=>x.id===id);if(i>=0)data.trades[i]=t}else{data.trades.push(t);data.xp+=5;levelUp();updateStreak()}if(persist()){clearTradeForm();render();document.getElementById('tradeMsg').textContent=id?'Изменения сохранены.':'Сделка записана. +5 XP за ведение дневника.'}};
document.getElementById('cancelTrade').onclick=clearTradeForm;document.getElementById('tradeFilter').onchange=renderTrades;

// TRADE AI: интерфейс первого этапа. Анализ не имитируется до подключения backend и источника котировок.
let aiChartDataUrl='';
document.getElementById('aiChartFile').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f){aiChartDataUrl='';document.getElementById('aiChartPreview').textContent='Изображение пока не выбрано.';return}if(!f.type.startsWith('image/')){document.getElementById('aiMessage').textContent='Выбери файл изображения.';e.target.value='';return}if(f.size>8*1024*1024){document.getElementById('aiMessage').textContent='Файл больше 8 МБ. Выбери изображение меньшего размера.';e.target.value='';return}const reader=new FileReader();reader.onload=()=>{aiChartDataUrl=String(reader.result||'');document.getElementById('aiChartPreview').innerHTML=`<img class="thumb" style="width:100%;height:auto;max-height:260px;object-fit:contain" src="${aiChartDataUrl}" alt="Предпросмотр графика"><div class="small">${esc(f.name)} · ${(f.size/1024).toFixed(0)} КБ · готов к отправке после подключения AI</div>`};reader.readAsDataURL(f)};
document.getElementById('aiAnalyzeBtn').onclick=()=>{const symbol=document.getElementById('aiSymbol').value.trim();const hasImage=!!aiChartDataUrl;if(!symbol&&!hasImage){document.getElementById('aiMessage').textContent='Укажи инструмент или загрузи скриншот графика.';return}document.getElementById('aiMessage').textContent='Интерфейс готов, но AI-модель и сервер анализа ещё не подключены. Реальный прогноз сейчас недоступен — сигнал не будет выдуман. Следующий этап: безопасное подключение API через сервер, без хранения секретного ключа в браузере.'};
document.getElementById('aiClearBtn').onclick=()=>{document.getElementById('aiSymbol').value='';document.getElementById('aiChartFile').value='';aiChartDataUrl='';document.getElementById('aiChartPreview').textContent='Изображение пока не выбрано.';document.getElementById('aiMessage').textContent='Поля очищены.'};

const financeDefaults={income:50000,debt:53000,savings:0,payment:14800,housing:26000,food:5000,transport:0,fun:3000,other:0};
function money(v){return (Number(v)||0).toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽'}
function renderFinance(){
  const f={...financeDefaults,...(data.finance||{})};
  const map={finIncome:'income',finDebt:'debt',finPayment:'payment',finSavings:'savings',finHousing:'housing',finFood:'food',finTransport:'transport',finFun:'fun',finOther:'other'};
  Object.entries(map).forEach(([id,key])=>{const el=document.getElementById(id);if(el&&document.activeElement!==el)el.value=f[key]??0});
  const expenses=['payment','housing','food','transport','fun','other'].reduce((sum,k)=>sum+(Number(f[k])||0),0);
  const balance=(Number(f.income)||0)-expenses;
  document.getElementById('finExpenses').textContent=money(expenses);
  const bal=document.getElementById('finBalance');bal.textContent=money(balance);bal.className=balance>=0?'positive':'negative';
  document.getElementById('finNetWorth').textContent=money((Number(f.savings)||0)-(Number(f.debt)||0));
}
document.getElementById('saveFinance').onclick=()=>{
  const ids={income:'finIncome',debt:'finDebt',payment:'finPayment',savings:'finSavings',housing:'finHousing',food:'finFood',transport:'finTransport',fun:'finFun',other:'finOther'};
  const next={};
  for(const [key,id] of Object.entries(ids)){const v=document.getElementById(id).value;if(v===''||!Number.isFinite(Number(v))||Number(v)<0){document.getElementById('financeMsg').textContent='Проверь суммы: введи число не меньше нуля.';return}next[key]=Number(v)}
  data.finance={...(data.finance||{}),...next};
  if(persist()){render();document.getElementById('financeMsg').textContent='Финансовые данные сохранены.'}
};
document.getElementById('resetFinance').onclick=()=>{
  if(!confirm('Вернуть стартовые значения финансов?'))return;
  data.finance={...financeDefaults};if(persist()){render();document.getElementById('financeMsg').textContent='Стартовые значения восстановлены.'}
};
function renderInvestments(){
  const arr=Array.isArray(data.investments)?data.investments:[];
  const invested=arr.reduce((a,x)=>a+(Number(x.qty)||0)*(Number(x.buy)||0),0);
  const value=arr.reduce((a,x)=>a+(Number(x.qty)||0)*(Number(x.current)||0),0);
  const pnl=value-invested;
  document.getElementById('investedTotal').textContent=money(invested);
  document.getElementById('portfolioValue').textContent=money(value);
  const pnlEl=document.getElementById('portfolioPnl');pnlEl.textContent=(pnl>0?'+':'')+money(pnl);pnlEl.className=pnl>=0?'positive':'negative';
  document.getElementById('investmentList').innerHTML=arr.length?arr.map(x=>{
    const cost=(Number(x.qty)||0)*(Number(x.buy)||0),now=(Number(x.qty)||0)*(Number(x.current)||0),diff=now-cost;
    return `<div class="trade"><div class="meta"><strong>${esc(x.name)} · ${esc(x.type)}</strong><span class="mini">Количество: ${Number(x.qty)} · Покупка: ${money(x.buy)} · Сейчас: ${money(x.current)}</span><div class="${diff>=0?'positive':'negative'}"><b>${diff>0?'+':''}${money(diff)}</b></div>${x.note?`<span class="mini">${esc(x.note)}</span>`:''}</div><div class="tradeActions"><button class="secondary" data-inv-edit="${x.id}">Изм.</button><button class="danger" data-inv-del="${x.id}">×</button></div></div>`
  }).join(''):'<div class="empty">Портфель пока пуст. Добавь первый актив выше.</div>';
  document.querySelectorAll('[data-inv-del]').forEach(b=>b.onclick=()=>{if(confirm('Удалить актив из портфеля?')){data.investments=data.investments.filter(x=>x.id!==b.dataset.invDel);persist();renderInvestments()}});
  document.querySelectorAll('[data-inv-edit]').forEach(b=>b.onclick=()=>editInvestment(b.dataset.invEdit));
}
function clearInvestmentForm(){
  ['invName','invQty','invBuy','invCurrent','invNote'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('invType').value='Акции';
  document.getElementById('saveInvestment').textContent='Добавить в портфель';
  document.getElementById('saveInvestment').dataset.editId='';
}
function editInvestment(id){
  const x=data.investments.find(a=>a.id===id);if(!x)return;
  document.getElementById('invType').value=x.type;document.getElementById('invName').value=x.name;
  document.getElementById('invQty').value=x.qty;document.getElementById('invBuy').value=x.buy;
  document.getElementById('invCurrent').value=x.current;document.getElementById('invNote').value=x.note||'';
  document.getElementById('saveInvestment').textContent='Сохранить изменения';
  document.getElementById('saveInvestment').dataset.editId=id;
  document.getElementById('finance').scrollIntoView({behavior:'smooth'});
}
document.getElementById('saveInvestment').onclick=()=>{
  const name=document.getElementById('invName').value.trim(),qty=Number(document.getElementById('invQty').value),buy=Number(document.getElementById('invBuy').value),current=Number(document.getElementById('invCurrent').value);
  if(!name||!document.getElementById('invQty').value||!document.getElementById('invBuy').value||document.getElementById('invCurrent').value===''||![qty,buy,current].every(Number.isFinite)||qty<=0||buy<0||current<0){document.getElementById('investmentMsg').textContent='Заполни название, количество и обе цены корректными числами.';return}
  const id=document.getElementById('saveInvestment').dataset.editId;
  const item={id:id||String(Date.now()),type:document.getElementById('invType').value,name,qty,buy,current,note:document.getElementById('invNote').value.trim()};
  if(id){const i=data.investments.findIndex(x=>x.id===id);if(i>=0)data.investments[i]=item}else data.investments.push(item);
  if(persist()){clearInvestmentForm();renderInvestments();document.getElementById('investmentMsg').textContent=id?'Актив обновлён.':'Актив добавлен в портфель.'}
};
document.getElementById('clearInvestment').onclick=()=>{clearInvestmentForm();document.getElementById('investmentMsg').textContent=''};

const awards=[
 ['iron','Тренировки','💪','Стальная воля','Сохрани 5 тренировок',()=>data.workouts.length>=5],
 ['streak7','Дисциплина','🔥','Неделя силы','Серия 7 дней',()=>data.streak>=7],
 ['first','Трейдинг','🎯','Первая запись','Запиши первую сделку',()=>data.trades.length>=1],
 ['ten','Трейдинг','📘','Опытный трейдер','Запиши 10 сделок',()=>data.trades.length>=10],
 ['focus','Особые достижения','🧘','Тишина разума','Заверши 5 медитаций',()=>data.sessions>=5],
 ['level5','Особые достижения','⚡','Пробуждение','Достигни 5 уровня',()=>data.level>=5]
];
const achievementCategories=['Тренировки','Дисциплина','Обучение','Финансы','Трейдинг','Особые достижения'];
function renderAchievements(){
 const unlocked=awards.filter(a=>a[5]()).length;
 document.getElementById('achievementTotal').textContent=`${unlocked} / ${awards.length}`;
 document.getElementById('achievementList').innerHTML=achievementCategories.map(cat=>{
  const list=awards.filter(a=>a[1]===cat),count=list.filter(a=>a[5]()).length;
  const body=list.length?list.map(([id,c,icon,name,desc,fn])=>`<div class="achievement ${fn()?'':'locked'}"><span class="symbol">${icon}</span><span><b>${name}</b><br><span class="small">${desc}</span></span><span class="pill">${fn()?'ОТКРЫТО':'ЗАКРЫТО'}</span></div>`).join(''):'<div class="empty">Достижения этой категории появятся позже.</div>';
  return `<hr class="sectionLine"><h3 style="color:var(--cyan)">${cat.toUpperCase()} <span class="small" style="float:right">${count} открыто</span></h3>${body}`;
 }).join('');
 document.getElementById('activePenaltyCount').textContent=(data.penalties||[]).filter(x=>!x.completed).length;
 document.getElementById('penaltyHistory').innerHTML=(data.penalties||[]).length?(data.penalties||[]).map(x=>`<div class="historyItem"><span>${esc(x.title||'Штраф')}<br><span class="small">${esc(x.date||'')}</span></span><span class="pill">${x.completed?'ВЫПОЛНЕН':'АКТИВЕН'}</span></div>`).join(''):'История пока пуста.';
}
document.getElementById('exportData').onclick=()=>{let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='SYSTEM-backup-'+dayKey()+'.json';a.click();URL.revokeObjectURL(url);document.getElementById('backupMsg').textContent='Резервная копия скачана.'};
document.getElementById('importData').onchange=e=>{let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let incoming=JSON.parse(r.result);if(!incoming||typeof incoming!=='object'||Array.isArray(incoming))throw Error();if(confirm('Заменить текущие данные резервной копией? Сначала скачай экспорт, если хочешь сохранить текущее состояние.')){Object.keys(data).forEach(k=>delete data[k]);Object.assign(data,incoming);data.goals=Array.isArray(data.goals)?data.goals:[];data.rankProgress=['E','D','C','B','A','S'].includes(data.rankProgress)?data.rankProgress:(Number(data.level)>=50?'S':Number(data.level)>=35?'A':Number(data.level)>=22?'B':Number(data.level)>=12?'C':Number(data.level)>=5?'D':'E');ensureRankBattleState();if(persist()){render();document.getElementById('backupMsg').textContent='Данные импортированы.'}}}catch(err){alert('Не удалось прочитать резервную копию.')}e.target.value=''};r.readAsText(f)};
clearTradeForm();clearInvestmentForm();renderExercises();draw();render();if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));
