// A fixed simulation tick makes the flight feel the same on different displays
// and lets the order service verify a finished flight from its steering inputs.
export const TICK = 1 / 30;
export const LIMIT = 60 * 30;
export const course = [
  {name:'درهٔ بنفش', start:0, gap:31, fall:.32, drift:0},
  {name:'دریای شفق', start:6, gap:25, fall:.39, drift:.035},
  {name:'لبهٔ خورشید', start:14, gap:20, fall:.46, drift:.065}
];

export function newFlight(seed, compact) {
  return {seed, compact, tick:0, beans:0, shields:3, level:0, ship:.5, previous:.5,
    velocity:0, items:[], next:8, count:0, immune:0, ended:false};
}
function random(f) {
  f.seed = (Math.imul(f.seed,1664525) + 1013904223) >>> 0;
  return f.seed / 4294967296;
}
export function advance(f, steering) {
  if(f.ended) return;
  const stage=course[f.level], edge=f.compact ? .076 : .046;
  const target=Math.max(edge,Math.min(1-edge,steering/255));
  f.tick++;
  f.previous=f.ship;
  // Exact critically damped spring integration, without frame-dependent overshoot.
  const omega=29, offset=f.ship-target, decay=Math.exp(-omega*TICK);
  const rate=f.velocity+omega*offset;
  f.ship=target+(offset+rate*TICK)*decay;
  f.velocity=(f.velocity-omega*rate*TICK)*decay;
  if(f.tick>=f.next){
    f.count++;
    const rock=f.count%3===0 || (f.level===2 && f.count%8===0);
    const x=.11+.78*random(f);
    f.items.push({rock,base:x,x,previousX:x,y:-.06,previousY:-.06,age:0,
      angle:random(f)*6.28,drift:stage.drift,speed:stage.fall*(rock?1.10:1)});
    f.next+=stage.gap;
  }
  for(const item of f.items){
    item.previousX=item.x;item.previousY=item.y;item.age+=TICK;
    item.x=item.base+item.drift*Math.sin(item.angle+item.age*2);
    item.y+=TICK*item.speed;
    if(item.y>=.85 && item.previousY<=.90 && Math.abs(item.x-f.ship)<=edge*(item.rock ? .84 : 1.08)){
      item.gone=true;
      if(!item.rock) f.beans++;
      else if(f.tick>=f.immune){f.shields--;f.immune=f.tick+30;}
      if(!f.shields) break;
    }
  }
  f.level=f.beans>=course[2].start ? 2 : f.beans>=course[1].start ? 1 : 0;
  f.items=f.items.filter(item=>!item.gone&&item.y<1.1);
  f.ended=f.shields===0 || f.tick>=LIMIT;
}
