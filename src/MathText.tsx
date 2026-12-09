import {useMemo} from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/** Typeset authored LaTeX only; HTML and unsafe TeX commands remain disabled. */
export function MathText({text}:{text:string}){
 const parts=useMemo(()=>{
  const pattern=/\$\$([\s\S]*?)\$\$|\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)|(?<!\$)\$(?!\$)([^$\n]+)\$(?!\$)/g;
  const result:Array<{text:string;html?:string;display?:boolean}>=[];
  let start=0;
  for(const match of text.matchAll(pattern)){
   if(match.index!>start)result.push({text:text.slice(start,match.index)});
   const display=match[1]!==undefined||match[2]!==undefined;
   const latex=match[1]??match[2]??match[3]??match[4];
   result.push({text:latex,display,html:katex.renderToString(latex,{displayMode:display,output:'htmlAndMathml',throwOnError:false,strict:false,trust:false,maxExpand:1000})});
   start=match.index!+match[0].length;
  }
  if(start<text.length)result.push({text:text.slice(start)});
  return result;
 },[text]);
 return <>{parts.map((part,i)=>part.html?<span key={i} className={part.display?'math-display':'math-inline'} dangerouslySetInnerHTML={{__html:part.html}}/>:<span key={i}>{part.text}</span>)}</>;
}
