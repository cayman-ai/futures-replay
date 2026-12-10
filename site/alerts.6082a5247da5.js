// This observer consumes only already-played ticks. It never places an order.
export class Alerts {
 constructor(config,previous=null){this.config={...config};this.previous=previous;this.fired=new Set();this.open=null;this.last=null;this.high=null;this.low=null;this.hasOpen=false;this.rangeSeen=false;this.rangeReady=false;this.dayHigh=null;this.dayLow=null;this.extents={};this.updates=[]}
 step(t,notify=true){const [sec,price]=t,c=this.config,out=[];this.updates=[];
  if(this.open===null){this.open=price;this.hasOpen=Math.floor(sec/60)===525}
  const emit=(key,condition,message,level=null,dir=0)=>{if(notify&&c[key]&&!this.fired.has(key)&&condition){this.fired.add(key);this.extents[key]={time:sec,extreme:price,level,dir,base:message};message=this.extensionMessage(key);out.push({key,time:sec,price,message})}};
  this.dayHigh=this.dayHigh===null?price:Math.max(this.dayHigh,price);this.dayLow=this.dayLow===null?price:Math.min(this.dayLow,price);
  emit('amplitude',this.dayHigh-this.dayLow>=c.amplitudePoints,`震幅已達設定 ${c.amplitudePoints} 點`);
  if(this.hasOpen){emit('openUp',price>=this.open+c.upPoints,`達開盤價＋${c.upPoints}點（${this.open+c.upPoints}）`,this.open+c.upPoints,1);emit('openDown',price<=this.open-c.downPoints,`達開盤價－${c.downPoints}點（${this.open-c.downPoints}）`,this.open-c.downPoints,-1)}
  if(sec<=c.cutoff){this.high=this.high===null?price:Math.max(this.high,price);this.low=this.low===null?price:Math.min(this.low,price);this.rangeSeen=true}
  else if(this.hasOpen&&this.rangeSeen){this.rangeReady=true;emit('rangeUp',price>=this.high,`突破上午區間高點 ${this.high}`,this.high,1);emit('rangeDown',price<=this.low,`跌破上午區間低點 ${this.low}`,this.low,-1)}
  const p=this.previous;if(this.hasOpen&&p&&this.open>=p.low&&this.open<=p.high){emit('yesterdayUp',price>=p.high,'',p.high,1);emit('yesterdayDown',price<=p.low,'',p.low,-1)}
  for(const [key,extent] of Object.entries(this.extents)){
   if(key!=='amplitude'){const dir=extent.dir||(key.endsWith('Up')?1:-1);extent.extreme=dir>0?Math.max(extent.extreme,price):Math.min(extent.extreme,price)}
   const message=this.extensionMessage(key);if(extent.shown===undefined)extent.shown=message;else if(message!==extent.shown){extent.shown=message;this.updates.push({key,time:extent.time,message})}
  }
  this.last=price;return out;
 }
 // After an alert fires, keep reporting how far price has run beyond its trigger level.
 extensionMessage(key){const e=this.extents[key],format=v=>Number(v).toLocaleString('zh-TW',{maximumFractionDigits:2});
  if(key==='amplitude')return `${e.base??'震幅已達設定'}，目前震幅 ${format(this.dayHigh-this.dayLow)} 點（高 ${format(this.dayHigh)} ／ 低 ${format(this.dayLow)}）`;
  const up=(e.dir||(key.endsWith('Up')?1:-1))>0,run=format(Math.max(0,up?e.extreme-e.level:e.level-e.extreme));
  if(key==='yesterdayUp'||key==='yesterdayDown')return `已${up?'突破昨高':'跌破昨低'}${format(e.level)}，已${up?'上行':'下行'}${run}點`;
  return `${e.base}，已${up?'上行':'下行'}${run}點`}
}
