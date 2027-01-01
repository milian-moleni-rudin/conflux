import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const source = html.slice(html.indexOf('class Engine{'), html.indexOf('\nclass Bot{'));
assert.ok(source.startsWith('class Engine{'), 'Engine source must exist');
const sandbox = { W:25, H:30, T:750, D:[[1,0],[0,1],[1,1],[1,-1]], G:[], xy:i=>[i%25,Math.floor(i/25)], inside:(x,y)=>x>=0&&x<25&&y>=0&&y<30 };
for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)if(x||y)sandbox.G.push([x,y]);
vm.runInNewContext(source+';globalThis.Engine=Engine;', sandbox);
const Engine = sandbox.Engine;
const at=(x,y)=>y*25+x;

test('red always starts and turns alternate',()=>{
 const g=new Engine(); assert.equal(g.turn,2);
 assert.equal(g.play(at(10,10)).p,2); assert.equal(g.turn,1);
 assert.equal(g.play(at(11,10)).p,1); assert.equal(g.turn,2);
});

for(const [name,dx,dy] of [['horizontal',1,0],['vertical',0,1],['diagonal down',1,1],['diagonal up',1,-1]]){
 test('captures five in a row: '+name,()=>{
  const g=new Engine(),x=12,y=12;
  for(let k=-2;k<=1;k++){const xx=x+dx*k,yy=y+dy*k;g.p[at(xx,yy)]=2}
  g.turn=2;const r=g.play(at(x+2*dx,y+2*dy));
  assert.ok(r.captured>=5);for(let k=-2;k<=2;k++)assert.equal(g.o[at(x+dx*k,y+dy*k)],2);
 });
}

test('four in a row does not capture',()=>{
 const g=new Engine();for(let x=10;x<13;x++)g.p[at(x,10)]=2;
 g.turn=2;const r=g.play(at(13,10));assert.equal(r.captured,0);
});

test('opponent marker blocks five',()=>{
 const g=new Engine();for(let x=10;x<13;x++)g.p[at(x,10)]=2;g.p[at(13,10)]=1;g.p[at(14,10)]=2;
 assert.equal(g.five(at(14,10),2),false);
});

test('captured territory blocks five',()=>{
 const g=new Engine();for(let x=10;x<14;x++)g.p[at(x,10)]=2;g.o[at(14,10)]=1;
 assert.equal(g.five(at(13,10),2),false);
});

test('diagonal neighbors join one captured component, including both colors',()=>{
 const g=new Engine();for(let x=10;x<15;x++)g.p[at(x,10)]=2;g.p[at(15,11)]=1;g.p[at(16,12)]=2;
 const n=g.capture(at(12,10),2);assert.equal(n,7);assert.equal(g.o[at(16,12)],2);
});

test('a five that joins two clusters captures both',()=>{
 const g=new Engine();for(let x=10;x<15;x++)g.p[at(x,10)]=2;g.p[at(9,9)]=1;g.p[at(15,11)]=1;
 const n=g.capture(at(12,10),2);assert.equal(n,7);assert.equal(g.o[at(9,9)],2);assert.equal(g.o[at(15,11)],2);
});

test('captured territory is permanent and unplayable',()=>{
 const g=new Engine();g.o[at(4,4)]=1;assert.equal(g.valid(at(4,4)),false);
 g.p[at(5,4)]=2;assert.equal(g.valid(at(5,4)),false);
});

test('a cell with every possible five blocked is not viable',()=>{
 const g=new Engine(),x=15,y=15;
 for(const[dx,dy]of gDirs())for(let k=-4;k<=4;k++)if(k!==0){const xx=x+dx*k,yy=y+dy*k;if(xx>=0&&xx<25&&yy>=0&&yy<30)g.p[at(xx,yy)]=Math.abs(k)%2?1:2}
 assert.equal(g.canMakeThrough(at(x,y),1),false);
 assert.equal(g.canMakeThrough(at(x,y),2),false);
});
function gDirs(){return [[1,0],[0,1],[1,1],[1,-1]]}

function enclosedPocket(g,area,owner=1){
 const xs=area.map(i=>i%25),ys=area.map(i=>Math.floor(i/25));
 const minX=Math.min(...xs)-1,maxX=Math.max(...xs)+1,minY=Math.min(...ys)-1,maxY=Math.max(...ys)+1;
 for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++)if(!area.includes(at(x,y)))g.o[at(x,y)]=owner;
}
test('dead area connects diagonally and awards the complete enclosed region',()=>{
 const g=new Engine(),area=[at(10,10),at(11,10),at(10,11),at(11,11)];
 enclosedPocket(g,area,1);g.p[at(10,10)]=2;g.resolveDead(false);
 for(const i of area)assert.equal(g.o[i],1);
});
test('dead area is awarded as one whole region by total boundary count',()=>{
 const g=new Engine(),area=[at(10,10),at(11,10),at(10,11),at(11,11)];
 enclosedPocket(g,area,2);g.o[at(12,10)]=1;g.resolveDead(false);
 for(const i of area)assert.equal(g.o[i],2);
});
test('an unresolved enclosed tie stays blocked and is awarded when boundary changes',()=>{
 const g=new Engine(),area=[at(10,10)];
 enclosedPocket(g,area,1);
 // Balance the boundary count by changing one of the eight adjacent territory cells.
 g.o[at(9,10)]=2;g.o[at(9,9)]=2;g.o[at(10,9)]=2;g.o[at(11,9)]=2;
 g.o[at(11,10)]=1;g.o[at(11,11)]=1;g.o[at(10,11)]=1;g.o[at(9,11)]=1;
 g.resolveDead(false);
 assert.equal(g.o[at(10,10)],0);assert.equal(g.dead[at(10,10)],1);assert.equal(g.valid(at(10,10)),false);
 g.o[at(8,10)]=2;g.resolveDead(false);
 assert.equal(g.o[at(10,10)],2);assert.equal(g.dead[at(10,10)],0);
});
test('a dead area is finalized black when its boundary remains tied',()=>{
 const g=new Engine(),area=[at(10,10)];
 enclosedPocket(g,area,1);
 g.o[at(9,10)]=2;g.o[at(9,9)]=2;g.o[at(10,9)]=2;g.o[at(11,9)]=2;
 g.o[at(11,10)]=1;g.o[at(11,11)]=1;g.o[at(10,11)]=1;g.o[at(9,11)]=1;
 g.resolveDead(true);
 assert.equal(g.dead[at(10,10)],2);
});
test('376 territory is a win, 375 is not',()=>{
 const g=new Engine();g.o.fill(0);for(let i=0;i<375;i++)g.o[i]=1;
 g.turn=2;g.play(749);assert.equal(g.over,false);
 g.o[748]=1;g.turn=2;g.play(747);assert.equal(g.over,true);assert.equal(g.winner,1);
});

test('undo restores game state including dead areas and turn',()=>{
 const g=new Engine();const before=g.turn;g.play(at(10,10));assert.equal(g.undo(),true);assert.equal(g.turn,before);assert.equal(g.moves,0);assert.equal(g.p[at(10,10)],0);
});

test('dead area is awarded by direct boundary count',()=>{
 const g=new Engine(),i=at(10,10);enclosedPocket(g,[i],1);g.o[at(9,10)]=2;
 g.resolveDead(false);assert.equal(g.o[i],1);
});
test('equal boundary count uses connected territory size',()=>{
 const g=new Engine(),i=at(10,10);enclosedPocket(g,[i],1);
 g.o[at(9,10)]=2;g.o[at(9,9)]=2;g.o[at(10,9)]=2;g.o[at(11,9)]=2;
 g.o[at(12,11)]=1;g.resolveDead(false);assert.equal(g.o[i],1);
});
test('an unresolved tie stays blocked and can later be awarded',()=>{
 const g=new Engine(),i=at(10,10);enclosedPocket(g,[i],1);
 g.o[at(9,10)]=2;g.o[at(9,9)]=2;g.o[at(10,9)]=2;g.o[at(11,9)]=2;
 g.o[at(11,10)]=1;g.o[at(11,11)]=1;g.o[at(10,11)]=1;g.o[at(9,11)]=1;
 g.resolveDead(false);assert.equal(g.dead[i],1);assert.equal(g.valid(i),false);
 g.o[at(8,10)]=2;g.resolveDead(false);assert.equal(g.o[i],2);assert.equal(g.dead[i],0);
});
