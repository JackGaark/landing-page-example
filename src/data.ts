import categoryData from './seasons.json';
export const seasons=categoryData;
export const themes=seasons;
export const terms=seasons.flatMap(s=>s.terms);
export const seasonForTerm=(index:number)=>seasons[terms[Math.max(0,Math.min(terms.length-1,index))].seasonId];
export const seasonProgress=(index:number,local=0)=>{const s=seasonForTerm(index);return Math.max(0,Math.min(1,(index-s.start+local)/s.terms.length));};
export const journeySolarPosition=(index:number,local=0)=>{const s=seasonForTerm(index);return Math.min(.985,.015+.97*(s.id+seasonProgress(index,local))/(seasons.length-1));};
export const bezier=(t:number)=>({x:52*(1-t)*(1-t)+1000*(1-t)*t+948*t*t,y:106*(1-t)*(1-t)-152*(1-t)*t+106*t*t});
export const solarPositions=seasons.map((_,i)=>.015+.97*i/(seasons.length-1));
