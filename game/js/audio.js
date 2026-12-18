// Synthesised WebAudio: chimes, pads, hits, static, bells. No audio files.
"use strict";
const Sound={
 ctx:null,muted:false,_noiseCache:{},
 ensure(){if(this.ctx){if(this.ctx.state==="suspended")this.ctx.resume().catch(()=>{});return;}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  this.ctx=new AC();},
 tone(freq,dur,type,vol,slideTo){if(this.muted)return;this.ensure();if(!this.ctx)return;
  const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();
  o.type=type||"sine";o.frequency.setValueAtTime(freq,t);
  if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
  g.gain.setValueAtTime(vol||0.12,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g).connect(this.ctx.destination);o.start(t);o.stop(t+dur);},
 noise(dur,vol){if(this.muted)return;this.ensure();if(!this.ctx)return;
  const t=this.ctx.currentTime,key=Math.round(dur*100);
  let buf=this._noiseCache[key];
  if(!buf){const len=this.ctx.sampleRate*dur;
   buf=this.ctx.createBuffer(1,len,this.ctx.sampleRate);const d=buf.getChannelData(0);
   for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
   this._noiseCache[key]=buf;}
  const src=this.ctx.createBufferSource();src.buffer=buf;
  const g=this.ctx.createGain();g.gain.value=vol||0.08;
  src.connect(g).connect(this.ctx.destination);src.start(t);},
 cast(){this.tone(880,0.18,"sine",0.08);setTimeout(()=>this.tone(1318,0.22,"sine",0.07),90);},
 soothe(){this.tone(392,0.3,"triangle",0.1,523);},
 hit(v){this.noise(0.12,0.1);this.tone(160+Math.min(200,v*8),0.16,"square",0.05,90);},
 hurt(){this.tone(220,0.3,"sawtooth",0.07,110);this.noise(0.2,0.06);},
 echo(){this.tone(660,0.4,"sine",0.06,660);setTimeout(()=>this.tone(660,0.35,"sine",0.04),140);},
 resonance(){[523,659,784,1046].forEach((f,i)=>setTimeout(()=>this.tone(f,0.35,"triangle",0.1),i*80));},
 staticNoise(){this.noise(0.35,0.12);},
 bell(){this.tone(1046,0.7,"sine",0.1);setTimeout(()=>this.tone(784,0.9,"sine",0.09),220);},
 phase(){this.tone(196,0.9,"sawtooth",0.08,98);this.noise(0.6,0.08);},
 win(){[523,659,784,1046,1318].forEach((f,i)=>setTimeout(()=>this.tone(f,0.5,"triangle",0.11),i*130));},
 lose(){[392,330,262,196].forEach((f,i)=>setTimeout(()=>this.tone(f,0.55,"triangle",0.1),i*180));},
};
