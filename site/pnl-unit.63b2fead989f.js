// Display-only switch: show profit/loss as TWD or as TX points (TWD ÷ 200 per point; multi-lot = points × lots).
const KEY='futuresReplay.pnlUnit',POINT_VALUE=200;
let unit='twd';try{if(localStorage.getItem(KEY)==='points')unit='points'}catch{}
export const pnlUnit=()=>unit;
export function setPnlUnit(v){unit=v==='points'?'points':'twd';try{localStorage.setItem(KEY,unit)}catch{}}
export const pnlValue=v=>Number.isFinite(v)&&unit==='points'?v/POINT_VALUE:v;
export const pnlLabel=()=>unit==='points'?'點':'TWD';
export const pnlSuffix=()=>unit==='points'?' 點':' 元';
// Points keep one decimal so costs and slippage stay visible; TWD stays whole.
export function pnlNum(v,d=0){const x=pnlValue(v);if(!Number.isFinite(x))return x===Infinity?'∞':'—';const digits=unit==='points'?Math.max(d,1):d;return x.toLocaleString('zh-TW',{maximumFractionDigits:digits,minimumFractionDigits:unit==='points'?0:d})}
export const pnlSigned=v=>(v>0?'+':'')+pnlNum(v);
export const pnlText=v=>unit==='points'?pnlSigned(v)+' 點':'TWD '+pnlSigned(v);
