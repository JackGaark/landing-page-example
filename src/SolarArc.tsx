import {useId,useLayoutEffect,useRef,useState} from 'react';
import {bezier,seasons,solarPositions} from './data';

/** The curve adapts to the viewport; all sun geometry retains its pixel proportions. */
export function SolarArc({activeSeason,progress}:{activeSeason:number;progress:number}){
 const ref=useRef<SVGSVGElement>(null);
 const [size,setSize]=useState({width:1000,height:126});
 const id=useId().replace(/:/g,'');
 const gradientId=`solar-course-${id}`,glowId=`solar-glow-${id}`;
 useLayoutEffect(()=>{
  const svg=ref.current;if(!svg)return;
  const measure=()=>{const bounds=svg.getBoundingClientRect();if(bounds.width>0&&bounds.height>0)setSize(previous=>previous.width===bounds.width&&previous.height===bounds.height?previous:{width:bounds.width,height:bounds.height});};
  measure();const observer=new ResizeObserver(measure);observer.observe(svg);return()=>observer.disconnect();
 },[]);
 const point=(t:number)=>{const p=bezier(t);return{x:p.x*size.width/1000,y:p.y*size.height/126}};
 const d=`M ${52*size.width/1000} ${106*size.height/126} Q ${size.width*.5} ${-76*size.height/126} ${948*size.width/1000} ${106*size.height/126}`;
 const sun=point(Math.max(.015,Math.min(.985,progress)));
 const active=seasons[activeSeason];
 return <svg ref={ref} className="solar-arc" aria-hidden="true" focusable="false">
  <defs>
   <linearGradient id={gradientId}>{seasons.map((s,i)=><stop key={s.id} offset={i/(seasons.length-1)} stopColor={s.color}/>)}</linearGradient>
   <filter id={glowId} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  <path d={d} fill="none" stroke="#8c929c" strokeOpacity=".25" vectorEffect="non-scaling-stroke"/>
  <path d={d} pathLength="1" fill="none" stroke={`url(#${gradientId})`} strokeWidth="1.7" strokeDasharray={`${Math.max(.001,Math.min(1,(progress-.015)/.97))} 1`} vectorEffect="non-scaling-stroke"/>
  {solarPositions.map((t,i)=>{const p=point(t);return <g key={i} transform={`translate(${p.x},${p.y})`}>
   <circle data-solar-marker={i} r={i===activeSeason?5:3} fill={seasons[i].color}/>
   {i===7&&Array.from({length:12},(_,j)=><line key={j} x1={Math.cos(j*Math.PI/6)*9} y1={Math.sin(j*Math.PI/6)*9} x2={Math.cos(j*Math.PI/6)*13} y2={Math.sin(j*Math.PI/6)*13} stroke="#c9ae7c"/>)}
   {(i===0||i===seasons.length-1)&&<>
    <path className="solar-horizon-sun" d="M -10 0 A 10 10 0 0 1 10 0" fill="none" stroke={seasons[i].color}/>
    <line x1="-15" y1="3" x2="15" y2="3" stroke={seasons[i].color}/>
    {i===seasons.length-1&&<line x1="-9" y1="7" x2="9" y2="7" stroke={seasons[i].color}/>}
   </>}
  </g>})}
  <circle cx={sun.x} cy={sun.y} r="11" fill={active.color} opacity=".4" filter={`url(#${glowId})`}/>
  <circle data-active-sun="true" cx={sun.x} cy={sun.y} r="5" fill="#ffe5bd"/>
 </svg>;
}
