// Pure engine: roguelike deckbuilder run over 6 stops, adaptive enemy AI,
// dual-faced cards, resonance/static tension, relics, rewards, branching.
"use strict";
function mulberry32(seed){let a=seed>>>0;const f=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};f.state=()=>a>>>0;f.setState=v=>{a=v|0;};return f;}
class Engine{
 constructor(seed,diff){
  this.rng=mulberry32(seed||(Math.random()*1e9)|0);
  this.diff=DIFFS[diff]?diff:"normal";const d=DIFFS[this.diff];
  this.calm=d.calm;this.maxCalm=d.calm;this.score=0;
  this.routeIdx=0;this.stopIdx=ROUTE[0];this.branch=null;
  this.masterDeck=STARTER.map(id=>({id,up:0}));
  this.relics=[];this.passengers=[];this.bond=0;this.pendingEnergy=0;this.pendingPower=0;this.over=false;this.won=false;this.loseReason="";
  this.reward=null;this.events=[];this.history=[];
  this.stats={played:0,resonances:0,damage:0,turns:0,quests:0,cheers:0,events:0};
  this.startFight();
 }
 shuffle(a){for(let i=a.length-1;i>0;i--){const j=(this.rng()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;}
 has(id){return this.relics.includes(id);}
 suitBond(suit){return this.passengers.some(i=>PASSENGERS[i].suit===suit);}
 questAdd(id,n){
  const q=this.quest;if(!q||q.done||q.id!==id)return;
  q.prog+=n;
  if(q.prog>=q.goal)this.questDone();
 }
 questDone(){
  const q=this.quest;if(!q||q.done)return;q.done=true;q.prog=q.goal;
  this.stats.quests++;this.score+=150;
  if(q.reward==="heal6")this.calm=Math.min(this.maxCalm,this.calm+6);
  else if(q.reward==="heal8")this.calm=Math.min(this.maxCalm,this.calm+8);
  else if(q.reward==="score")this.score+=300;
  else if(q.reward==="energy")this.pendingEnergy+=1;
  this.events.push({type:"quest",id:q.id,reward:q.reward});
 }
 stop(){return STOPS[this.stopIdx];}
 startFight(){
  const s=this.stop(),d=DIFFS[this.diff];
  this.enemy={hp:Math.round(s.hp*d.hpMul),maxHp:Math.round(s.hp*d.hpMul),block:0,str:0,
    echo:0,vuln:this.has("candy")?2:0,weak:0,phase:1,turnCount:0};
  this.deck=this.shuffle(this.masterDeck.map(c=>({...c})));
  this.discard=[];this.exhaustPile=[];this.hand=[];
  this.energy=3;this.block=this.has("strap")?8:0;this.power=0;
  this.playerWeak=0;this.static=0;this.chain=0;this.lastFace=null;this.staticMeter=0;
  this.firstSoothe=true;this.firstCast=true;this.turn=1;this.history=[];this.adapted=false;
  if(this.has("badge"))this.energy+=1;
  if(this.pendingEnergy>0){this.energy+=1;this.pendingEnergy--;}
  this.power+=this.pendingPower;this.pendingPower=0;
  // One quest per stop; bond quest only once someone rides with you.
  const qpool=QUESTS.filter(q=>q.id!=="bond"||this.passengers.length);
  // Opening highlight: stop 1 always teaches the core choice — Resonance quest
  // and a hand that can alternate faces immediately (0-cost Soothe + free Casts).
  this.quest=this.routeIdx===0?{...QUESTS[0],prog:0,done:false}
    :{...qpool[(this.rng()*qpool.length)|0],prog:0,done:false};
  if(this.routeIdx===0){
   const want=["count","announce","breath","milk","window"];
   this.hand=want.map(id=>{const i=this.deck.findIndex(c=>c.id===id);
     return i>=0?this.deck.splice(i,1)[0]:{id,up:0};});
   if(this.has("map"))this.draw(1);
  }else this.draw(this.has("map")?6:5);
  this.chooseIntent();
  this.events.push({type:"fight",stop:this.stopIdx});
 }
 draw(n){for(let k=0;k<n;k++){if(this.hand.length>=9)return;
  if(!this.deck.length){this.deck=this.shuffle(this.discard);this.discard=[];}
  if(this.deck.length)this.hand.push(this.deck.pop());}}
 // --- Adaptive enemy AI: reads the board, telegraphs honestly. ---
 chooseIntent(){
  const e=this.enemy,s=this.stop(),r=this.rng;
  const atk=Math.round(s.atk*DIFFS[this.diff].atkMul)+e.str;
  const hpFrac=e.hp/e.maxHp;
  let it;
  if(s.boss&&hpFrac<=0.25&&e.phase===2){e.phase=3;it={kind:"finale",x:atk+4};this.events.push({type:"phase3"});}
  else if(s.boss&&hpFrac<=0.5&&e.phase===1){e.phase=2;it={kind:"lightsout",x:0};this.events.push({type:"phase"});}
  else if(this.block>=12&&r()<0.75)it={kind:"pierce",x:atk+2};
  else if(e.echo>=6&&r()<0.7)it={kind:"cleanse",x:Math.max(3,atk-4)};
  else if(this.chain>=2&&r()<0.65)it={kind:"interrupt",x:Math.max(3,atk-5)};
  else if(this.calm<=18&&r()<0.6)it={kind:"heavy",x:atk+7};
  else if(hpFrac<=0.3&&e.str<3&&r()<0.45)it={kind:"buff",x:2};
  else if(s.shape===4&&this.static===0&&r()<0.5)it={kind:"static",x:Math.max(3,atk-5)};
  else if(r()<0.22)it={kind:"multi",x:Math.max(3,Math.round(atk*0.55)),hits:2};
  else if(r()<0.18)it={kind:"debuff",x:Math.max(2,atk-6)};
  else it={kind:"attack",x:atk+((r()*3)|0)-1};
  if(e.phase>=2&&it.x)it.x+=2;
  this.intent=it;return it;
 }
 intentAtk(){return Math.round(this.stop().atk*DIFFS[this.diff].atkMul)+this.enemy.str+(this.enemy.phase>=2?2:0);}
 // Mid-turn adaptation: pierce/interrupt read the CURRENT board (block/chain
 // are reset before chooseIntent, so choosing there made them unreachable).
 // The intent bubble updates immediately, so the telegraph stays honest.
 adaptIntent(){
  if(this.adapted||this.over||this.reward||!this.intent)return;
  const overridable=["attack","multi","heavy","debuff","static"];
  if(!overridable.includes(this.intent.kind))return;
  if(this.block>=18&&this.rng()<0.4){
   this.intent={kind:"pierce",x:Math.max(3,this.intentAtk()-2)};this.adapted=true;
   this.events.push({type:"adapt",kind:"pierce"});}
  else if(this.chain>=2&&this.rng()<0.25){
   this.intent={kind:"interrupt",x:Math.max(3,this.intentAtk()-8)};this.adapted=true;
   this.events.push({type:"adapt",kind:"interrupt"});}
 }
 cardVal(inst){const c=CARD_BY_ID[inst.id],u=inst.up?1:0;
  // Upgrade boosts only stats the card already has — no hidden new effects.
  const up=(v,amt)=>v?v+amt*(u?1:0):v;
  return{...c,dmg:up(c.dmg,4),block:up(c.block,4),echo:up(c.echo,3),
   bBlock:up(c.bBlock,4),bHeal:up(c.bHeal,3),heal:up(c.heal,3),bEcho:up(c.bEcho,3)};}
 canPlay(i,side){if(this.over||this.reward||(side!=="soothe"&&side!=="cast")||i<0||i>=this.hand.length)return false;
  const c=this.cardVal(this.hand[i]);
  return side==="soothe"?this.energy>=c.cost:this.energy>=(c.bCost||0);}
 snapshot(){const{rng,events,history,...rest}=this;return JSON.stringify({...rest,rngState:rng.state()});}
 restore(snap){const o=JSON.parse(snap),st=o.rngState;delete o.rngState;Object.assign(this,o);this.rng=mulberry32(0);if(st!==undefined)this.rng.setState(st);this.events=[];}
 undo(){if(!this.history.length||this.over||this.reward)return false;
  this.restore(this.history.pop());this.events=[{type:"undo"}];return true;}
 dealDamage(raw,src){
  let dmg=raw;
  if(this.enemy.vuln>0)dmg=Math.round(dmg*1.5);
  const blocked=Math.min(this.enemy.block,dmg);this.enemy.block-=blocked;dmg-=blocked;
  this.enemy.hp-=dmg;this.stats.damage+=dmg;this.score+=dmg*10;
  this.events.push({type:"hit",value:dmg,blocked,src:src||"soothe"});
  if(this.enemy.hp<=0)this.fightWon();
  return dmg;
 }
 play(i,side){
  if(!this.canPlay(i,side))return false;
  this.history.push(this.snapshot());if(this.history.length>40)this.history.shift();
  this.events=[];
  const inst=this.hand[i],c=this.cardVal(inst);this.hand.splice(i,1);
  // Resonance vs Static tension.
  if(this.lastFace&&this.lastFace!==side){this.chain++;this.staticMeter=0;this.questAdd("alternate",1);}
  else if(this.lastFace===side){this.chain=0;this.staticMeter++;
   if(this.staticMeter>=2){this.staticMeter=0;this.enemy.str+=1;
    if(this.intent&&this.intent.x&&this.intent.kind!=="buff")this.intent.x+=1;
    this.events.push({type:"staticBuild"});}}
  else this.chain=1;
  this.lastFace=side;this.stats.played++;
  const bonded=this.suitBond(c.suit);
  if(bonded){this.questAdd("bond",1);this.bond++;
   const need=this.has("thermos")?8:10;
   if(this.bond>=need){this.bond=0;this.stats.cheers++;
    this.calm=Math.min(this.maxCalm,this.calm+2+(this.has("thermos")?3:0));
    this.draw(1);this.score+=60;this.events.push({type:"cheer"});}}
  let exhausted=false;
  if(side==="soothe"){
   this.energy-=c.cost;
   let per=(c.dmg||0)+this.power+(bonded?1:0)-(this.playerWeak>0?2:0);
   const cocoa=this.firstSoothe&&this.has("cocoa");
   if(cocoa)this.events.push({type:"relic",id:"cocoa"});
   this.firstSoothe=false;
   for(let h=0;h<(c.hits||1)&&!this.over&&!this.reward;h++)this.dealDamage(Math.max(0,per+(h===0&&cocoa?9:0)),c.id);
   if(!this.reward&&!this.over){if(c.echo)this.enemy.echo+=c.echo;
   if(c.vuln)this.enemy.vuln+=c.vuln;
   if(c.weak)this.enemy.weak+=c.weak;
   if(c.block){this.block+=c.block;this.questAdd("block",c.block);}
   if(c.draw)this.draw(c.draw);}
   if(c.heal)this.calm=Math.min(this.maxCalm,this.calm+c.heal);
   exhausted=!!c.exhaust;
   this.events.push({type:"soothe",card:c});
  }else{
   this.energy-=(c.bCost||0);
   const gain=this.static>0?0:(c.bEnergy||0);
   this.energy+=gain;
   if(c.bBlock){const bb=c.bBlock+(bonded?1:0);this.block+=bb;this.questAdd("block",bb);}
   if(c.bDraw)this.draw(c.bDraw);
   if(c.bHeal)this.calm=Math.min(this.maxCalm,this.calm+c.bHeal);
   if(c.bEcho)this.enemy.echo+=c.bEcho;
   if(c.bVuln)this.enemy.vuln+=c.bVuln;
   if(c.bWeak)this.enemy.weak+=c.bWeak;
   if(c.bPower)this.power+=c.bPower;
   exhausted=!!c.exhaustB;
   if(this.firstCast&&this.has("umbrella"))this.draw(1);
   this.firstCast=false;
   this.events.push({type:"cast",card:c,value:gain,blockedByStatic:this.static>0&&(c.bEnergy||0)>0});
  }
  (exhausted?this.exhaustPile:this.discard).push(inst);
  if(this.chain>=3&&!this.over&&!this.reward){
   this.chain=0;this.stats.resonances++;this.score+=80;
   const burst=this.has("radio")?12:8;
   this.events.push({type:"resonance",value:burst});
   this.questAdd("resonance",1);
   this.dealDamage(burst,"resonance");
   if(this.has("splitter")){this.draw(1);this.energy+=1;}
  }
  this.adaptIntent();
  return true;
 }
 fightWon(){
  if(this.reward||this.over)return;
  if(this.quest&&this.quest.id==="swift"&&this.turn<=this.quest.goal)this.questDone();
  const pIdx=PASSENGERS.findIndex(x=>x.stop===this.stopIdx);
  if(pIdx>=0&&!this.passengers.includes(pIdx)){
   this.passengers.push(pIdx);this.score+=120;
   this.events.push({type:"passenger",idx:pIdx});}
  this.score+=250+(this.stop().elite?200:0)+(this.stop().boss?500:0);
  this.events.push({type:"station",stop:this.stopIdx});
  if(this.routeIdx>=ROUTE.length-1)return this.finish(true);
  // Build reward: 3 card choices (+relic on elite / stops 2,4; branch next).
  const pool=CARDS.filter(c=>c.rar>0);
  const picks=[];const used=new Set();
  while(picks.length<3){const c=pool[(this.rng()*pool.length)|0];
   if(!used.has(c.id)){used.add(c.id);picks.push(c.id);}}
  const relicDue=this.stop().elite||this.routeIdx===1||this.routeIdx===3;
  const relicPool=RELICS.filter(r=>!this.has(r.id));
  const relicPicks=relicDue?this.shuffle([...relicPool]).slice(0,3).map(r=>r.id):[];
  const eventDue=this.routeIdx===0||this.routeIdx===2||this.routeIdx===4;
  this.reward={stage:eventDue?"event":"card",cards:picks,relics:relicPicks,
   event:eventDue?(this.rng()*EVENTS.length)|0:null,
   branchNext:ROUTE[this.routeIdx+1]==="branch"};
 }
 pickEvent(choiceIdx){
  if(!this.reward||this.reward.stage!=="event")return false;
  const ev=EVENTS[this.reward.event],ch=ev.choices[choiceIdx];
  if(!ch)return false;
  this.events=[];this.stats.events++;
  if(ch.fx==="heal10")this.calm=Math.min(this.maxCalm,this.calm+10);
  else if(ch.fx==="heal12")this.calm=Math.min(this.maxCalm,this.calm+12);
  else if(ch.fx==="maxcalm"){this.maxCalm+=6;this.calm=Math.min(this.maxCalm,this.calm+6);}
  else if(ch.fx==="score"){this.score+=400;this.calm=Math.min(this.maxCalm,this.calm+4);}
  else if(ch.fx==="power")this.pendingPower+=1;
  else if(ch.fx==="energy2")this.pendingEnergy+=2;
  else if(ch.fx==="upgrade"||ch.fx==="thin"){
   // Player picks the card — never silently the first one.
   const cand=this.masterDeck.map((c,i)=>i).filter(i=>!this.masterDeck[i].up&&
     (ch.fx==="upgrade"||this.masterDeck[i].id==="breath"||this.masterDeck[i].id==="milk"));
   if(cand.length){this.reward={...this.reward,stage:"event-pick",fx:ch.fx,cand};
    this.events.push({type:"event",id:ev.id,fx:ch.fx});return true;}
   this.calm=Math.min(this.maxCalm,this.calm+5);
  }
  this.events.push({type:"event",id:ev.id,fx:ch.fx});
  this.reward.stage="card";return true;
 }
 pickEventCard(deckIdx){
  if(!this.reward||this.reward.stage!=="event-pick")return false;
  if(!this.reward.cand.includes(deckIdx))return false;
  this.events=[];
  if(this.reward.fx==="upgrade")this.masterDeck[deckIdx].up=1;
  else this.masterDeck.splice(deckIdx,1);
  this.events.push({type:"eventCard",fx:this.reward.fx});
  this.reward={...this.reward,stage:"card",fx:null,cand:null};return true;
 }
 pickRewardCard(id){ // id null = skip, heal 5
  if(!this.reward||this.reward.stage!=="card")return false;
  if(id&&!this.reward.cards.includes(id))return false;
  this.events=[];
  if(id)this.masterDeck.push({id,up:0});else this.calm=Math.min(this.maxCalm,this.calm+5);
  this.events.push({type:"rewardCard",id});
  if(this.reward.relics.length){this.reward.stage="relic";return true;}
  return this.afterReward();
 }
 pickRewardRelic(id){
  if(!this.reward||this.reward.stage!=="relic")return false;
  if(id&&!this.reward.relics.includes(id))return false;
  this.events=[];
  if(id&&!this.has(id)){this.relics.push(id);
   if(id==="badge"){this.maxCalm+=12;this.calm=Math.min(this.maxCalm,this.calm+12);}}
  this.events.push({type:"rewardRelic",id});
  return this.afterReward();
 }
 afterReward(){
  if(this.reward.branchNext){this.reward={stage:"branch"};return true;}
  this.reward=null;this.advance();return true;
 }
 pickBranch(elite){
  if(!this.reward||this.reward.stage!=="branch")return false;
  this.events=[];this.branch=elite?"elite":"safe";this.reward=null;
  this.routeIdx++;this.stopIdx=elite?3:2;
  this.calm=Math.min(this.maxCalm,this.calm+3);
  if(this.has("candy"))this.calm=Math.min(this.maxCalm,this.calm+4);
  this.startFight();return true;
 }
 advance(){
  this.routeIdx++;
  const nxt=ROUTE[this.routeIdx];
  this.stopIdx=nxt==="branch"?(this.branch==="elite"?3:2):nxt;
  if(this.has("candy"))this.calm=Math.min(this.maxCalm,this.calm+4);
  this.calm=Math.min(this.maxCalm,this.calm+3);
  this.startFight();
 }
 upgradeChoice(){ // offered inside reward card stage via UI button: upgrade random? no—UI picks from deck
  return this.masterDeck.map((c,i)=>c.up?null:i).filter(i=>i!==null);
 }
 upgradeCard(deckIdx){
  if(!this.reward||(this.reward.stage!=="card"&&this.reward.stage!=="upgrade"))return false;
  const c=this.masterDeck[deckIdx];if(!c||c.up)return false;
  c.up=1;this.events=[{type:"upgrade",id:c.id}];
  if(this.reward.relics.length){this.reward.stage="relic";return true;}
  return this.afterReward();
 }
 hurtPlayer(x,pierce){
  let dmg=x;
  if(this.enemy.weak>0)dmg=Math.round(dmg*0.75);
  let blocked=0;
  if(!pierce){blocked=Math.min(this.block,dmg);this.block-=blocked;dmg-=blocked;}
  this.calm-=dmg;
  this.events.push({type:"hurt",value:dmg,blocked,pierce:!!pierce});
  if(this.calm<=0)this.finish(false,"calm");
 }
 endTurn(){
  if(this.over||this.reward)return false;
  this.history=[];this.events=[];this.stats.turns++;
  if(this.static>0)this.static--;if(this.playerWeak>0)this.playerWeak--;
  const it=this.intent,e=this.enemy;
  this.events.push({type:"intentExec",intent:it});
  if(it.kind==="finale"){this.static=2;e.str+=3;e.block+=16;this.hurtPlayer(it.x);}
  else if(it.kind==="lightsout"){this.static=2;e.str+=2;e.block+=12;}
  else if(it.kind==="buff"){e.str+=it.x;e.block+=10;}
  else if(it.kind==="cleanse"){e.echo=Math.floor(e.echo/2);this.hurtPlayer(it.x);}
  else if(it.kind==="interrupt"){this.hurtPlayer(it.x);
   if(this.hand.length)this.discard.push(this.hand.splice((this.rng()*this.hand.length)|0,1)[0]);
   this.chain=0;}
  else if(it.kind==="static"){this.hurtPlayer(it.x);this.static=2;}
  else if(it.kind==="debuff"){this.hurtPlayer(it.x);this.playerWeak=2;}
  else if(it.kind==="pierce")this.hurtPlayer(it.x,true);
  else if(it.kind==="multi"){for(let h=0;h<it.hits&&!this.over;h++)this.hurtPlayer(it.x);}
  else this.hurtPlayer(it.x);
  if(this.over)return true;
  // Echo ticks after the enemy acts.
  if(e.echo>0){const tick=e.echo+(this.has("ticket")?2:0);
   e.echo=Math.max(0,e.echo-1);
   this.events.push({type:"echoTick",value:tick});
   // Quest credit (incl. Vulnerable) lands before any victory settlement.
   this.questAdd("echo",e.vuln>0?Math.round(tick*1.5):tick);
   const keepBlock=e.block;e.block=0; // echo ignores enemy block
   this.dealDamage(tick,"echo");e.block=keepBlock;
   if(this.reward||this.over)return true;}
  if(e.vuln>0)e.vuln--;if(e.weak>0)e.weak--;
  this.discard.push(...this.hand);this.hand=[];
  this.block=this.has("strap")?Math.floor(this.block/2):0;
  this.energy=3;this.chain=0;this.lastFace=null;this.staticMeter=0;this.turn++;this.adapted=false;
  this.draw(5);this.chooseIntent();
  return true;
 }
 finish(won,reason){
  if(this.over)return false;
  this.over=true;this.won=won;this.loseReason=reason||"";this.reward=null;
  if(won)this.score+=this.calm*20;
  this.score=Math.round(this.score*DIFFS[this.diff].scoreMul);
  this.events.push({type:won?"win":"lose"});return true;
 }
 stars(){return!this.won?0:this.calm>=40?3:this.calm>=20?2:1;}
}
// Greedy bot for balance checks.
function botPlay(seed,diff){
 const g=new Engine(seed,diff);let guard=0;
 while(!g.over&&guard++<800){
  if(g.reward){
   if(g.reward.stage==="event")g.pickEvent(g.calm<g.maxCalm*0.6?0:1);
   else if(g.reward.stage==="event-pick")g.pickEventCard(g.reward.cand[0]);
   else if(g.reward.stage==="card"){
    const best=g.reward.cards.map(id=>CARD_BY_ID[id])
      .sort((a,b)=>((b.dmg||0)*(b.hits||1)+(b.echo||0)*2)-((a.dmg||0)*(a.hits||1)+(a.echo||0)*2))[0];
    g.pickRewardCard(best?best.id:null);
   }else if(g.reward.stage==="relic")g.pickRewardRelic(g.reward.relics[0]);
   else g.pickBranch(seed%2===0);
   continue;}
  let acted=true,inner=0;
  while(acted&&!g.over&&!g.reward&&inner++<30){
   acted=false;
   const opts=[];
   g.hand.forEach((inst,i)=>{const c=g.cardVal(inst);
    if(g.canPlay(i,"soothe"))opts.push({i,side:"soothe",
      v:((c.dmg||0)*(c.hits||1)+(c.echo||0)*2.2+(c.vuln||0)*4+(c.block||0)*0.7)/Math.max(1,c.cost)});
    if(g.canPlay(i,"cast"))opts.push({i,side:"cast",
      v:(c.bEnergy||0)*3+(c.bBlock||0)*0.7+(c.bDraw||0)*3+(c.bPower||0)*5+(c.bEcho||0)*2});});
   opts.sort((a,b)=>b.v-a.v);
   // Prefer alternating for resonance when close in value.
   const pick=opts.find(o=>g.chain>=1&&o.side!==g.lastFace&&o.v>=opts[0].v*0.55)||opts[0];
   if(pick&&pick.v>0.5&&g.play(pick.i,pick.side))acted=true;
  }
  if(!g.over&&!g.reward)g.endTurn();
 }
 return g;
}
if(typeof module!=="undefined")module.exports={Engine,botPlay,mulberry32};
