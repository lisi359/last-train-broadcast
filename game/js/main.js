// Boot + input. ?shot=play|reward|boss|title seeds demo states for screenshots.
"use strict";
let game=null,diff="normal";
const best=()=>{try{return +(localStorage.getItem("ltb-best")||0);}catch{return 0;}};
function newGame(seed){
 game=new Engine(seed,diff);
 $("titleOv").classList.remove("show");$("endOv").classList.remove("show");
 render(game);setLog(T[lang].coach);
 // Opening highlight: carriage lights sweep on, bell + static, first choice glows.
 const sc=$("scene");sc.classList.remove("opening");void sc.offsetWidth;sc.classList.add("opening");
 setTimeout(()=>sc.classList.remove("opening"),1700);
}
function after(action){
 if(!action)return;
 playEvents(game);
 if(game.over&&game.score>best()){try{localStorage.setItem("ltb-best",game.score);}catch{}}
 render(game);
}
document.addEventListener("click",e=>{
 const el=e.target.closest("[data-play],[data-diff],[data-event],[data-event-card],[data-reward-card],[data-reward-relic],[data-branch],[data-upgrade-idx],[data-reward-skip],[data-reward-upgrade],[data-reward-back]");
 if(el){
  if(el.dataset.play){const[i,side]=el.dataset.play.split(":");after(game.play(+i,side));}
  else if(el.dataset.eventCard!==undefined&&el.dataset.eventCard!=="")after(game.pickEventCard(+el.dataset.eventCard));
  else if(el.dataset.event!==undefined&&el.dataset.event!=="")after(game.pickEvent(+el.dataset.event));
  else if(el.dataset.diff){diff=el.dataset.diff;renderTitle(diff,best());}
  else if(el.dataset.rewardCard)after(game.pickRewardCard(el.dataset.rewardCard));
  else if(el.dataset.rewardRelic)after(game.pickRewardRelic(el.dataset.rewardRelic));
  else if(el.dataset.branch)after(game.pickBranch(el.dataset.branch==="elite"));
  else if(el.dataset.upgradeIdx!==undefined&&el.dataset.upgradeIdx!=="")after(game.upgradeCard(+el.dataset.upgradeIdx));
  else if(el.dataset.rewardSkip)after(game.pickRewardCard(null));
  else if(el.dataset.rewardUpgrade){game.reward.stage="upgrade";render(game);}
  else if(el.dataset.rewardBack){game.reward.stage="card";render(game);}
  return;
 }
 switch(e.target.closest("button")?.id){
  case "startBtn":Sound.ensure();newGame();Sound.bell();break;
  case "againBtn":newGame();break;
  case "restartBtn":$("titleOv").classList.add("show");renderTitle(diff,best());break;
  case "endBtn":after(game.endTurn());break;
  case "undoBtn":after(game.undo());break;
  case "langBtn":lang=lang==="en"?"zh":"en";renderTitle(diff,best());if(game)render(game);break;
  case "muteBtn":Sound.muted=!Sound.muted;$("muteBtn").textContent=Sound.muted?"🔇":"🔊";break;
  case "howBtn":case "tutorialBtn":$("howOv").classList.add("show");break;
  case "howClose":$("howOv").classList.remove("show");break;
  case "deckBtn":if(game){$("deckTitle").textContent=T[lang].deck;
    $("deckGrid").innerHTML=game.masterDeck.map(inst=>cardHTML(inst)).join("");
    $("deckOv").classList.add("show");}break;
  case "deckClose":$("deckOv").classList.remove("show");break;
 }
});
document.addEventListener("keydown",e=>{
 const digit=/^(?:Digit|Numpad)([1-9])$/.exec(e.code||"");
 if(e.key==="Escape"){$("howOv").classList.remove("show");$("deckOv").classList.remove("show");return;}
 const ov=document.querySelector(".overlay.show");
 if(ov){ // Options are keyboard-selectable: 1-9 picks, arrows move, Enter/Space confirms.
  const opts=[...ov.querySelectorAll("[data-event],[data-event-card],[data-reward-card],[data-reward-relic],[data-branch],[data-upgrade-idx]")];
  if(digit&&opts[+digit[1]-1]){e.preventDefault();opts[+digit[1]-1].click();}
  else if((e.key==="Enter"||e.key===" ")&&document.activeElement&&opts.includes(document.activeElement)){
   e.preventDefault();document.activeElement.click();}
  else if(e.key.startsWith("Arrow")&&opts.length){e.preventDefault();
   const i=opts.indexOf(document.activeElement);
   const n=e.key==="ArrowLeft"||e.key==="ArrowUp"?(i<=0?opts.length-1:i-1):(i+1)%opts.length;
   opts[n].focus();}
  return;}
 if(!game)return;
 if(e.code==="Space"){e.preventDefault();after(game.endTurn());}
 else if(digit)after(game.play(+digit[1]-1,e.shiftKey?"cast":"soothe"));
 else if(e.key==="u"||e.key==="U")after(game.undo());
 else if(e.key==="m"||e.key==="M")$("muteBtn").click();
});
renderTitle(diff,best());
const shot=new URLSearchParams(location.search).get("shot");
if(shot&&shot!=="title"){
 newGame(20261218);
 if(shot==="play"||shot==="boss"||shot==="reward"||shot==="event"){
  // Mid-run demo: relics, statuses, resonance primed.
  game.relics=["ticket","cocoa","strap","radio"];
  game.passengers=[0,1,3];game.bond=6;
  game.masterDeck.push({id:"fireworks",up:1},{id:"melody",up:0},{id:"blanket",up:0});
  if(shot==="boss"){game.routeIdx=5;game.stopIdx=6;game.branch="elite";game.startFight();
   game.enemy.hp=Math.round(game.enemy.maxHp*0.42);}
  game.enemy.echo=4;game.enemy.vuln=2;game.block=9;game.power=1;game.chain=2;game.lastFace="cast";
  game.hand=[{id:"fireworks",up:1},{id:"crane",up:0},{id:"tea",up:0},{id:"count",up:0},{id:"blanket",up:0}];
  game.energy=4;game.chooseIntent();
  if(shot==="event"){game.reward={stage:"event",event:0,cards:["choir","sunrise","loop"],relics:[],branchNext:false};}
  if(shot==="reward"){game.reward={stage:"card",cards:["choir","sunrise","loop"],
    relics:["splitter"],branchNext:false};}
  render(game);
 }
}
