import {useEffect,useMemo,useRef,useState} from 'react';
import DOMPurify from 'dompurify';
import katex from 'katex';
import richDefinitions from './rich-definitions.json';
import anchorIndices from './glossary-anchors.json';
import {MathText} from './MathText';

type Video={id:string;title:string;source:string};
type Definition={anchor:string;html:string;videos:Video[]};
const definitions=richDefinitions as Record<string,Definition>;
const anchors=anchorIndices as Record<string,number>;
const glossary='https://developers.google.com/machine-learning/glossary';
function normalizeLatex(s:string){return s.replace(/\\\\/g,'\\').replace(/\\([_^])/g,'$1').replace(/\\\*/g,'×').replace(/\\~/g,'≈').replace(/\\\[/g,'[').replace(/\\\]/g,']').replace(/(?<!\\)%/g,'\\%');}
function EmbeddedVideo({video}:{video:Video}){
 const [playing,setPlaying]=useState(false);
 return <figure className="resource-video">{playing?<iframe title={video.title} src={`https://www.youtube-nocookie.com/embed/${video.id}`} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<button className="load-video" onClick={()=>setPlaying(true)}>Play video: {video.title}<span>Loads the YouTube player</span></button>}<figcaption><a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noopener noreferrer">Watch on YouTube</a> · <a href={video.source} target="_blank" rel="noopener noreferrer">Original lesson</a></figcaption></figure>;
}
export default function RichDefinition({name,fallback,onTerm}:{name:string;fallback:string;onTerm:(index:number)=>void}){
 const ref=useRef<HTMLDivElement>(null);const entry=definitions[name];
 const safe=useMemo(()=>entry?DOMPurify.sanitize(entry.html,{USE_PROFILES:{html:true},FORBID_TAGS:['style','form','input','button','iframe','video','audio','script'],FORBID_ATTR:['style','srcset'],ALLOW_DATA_ATTR:false}):'',[entry]);
 useEffect(()=>{
  const root=ref.current;if(!root||!entry)return;
  // Restore native disclosure controls without running any source-site scripts.
  root.querySelectorAll('section.expandable').forEach(section=>{const heading=section.querySelector('h4');const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent=(heading?.textContent??'Further details').trim().replace(/^Click the icon (?:to learn |for |to )/i,'');heading?.remove();details.appendChild(summary);while(section.firstChild)details.appendChild(section.firstChild);section.replaceWith(details)});
  root.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(link=>{
   const original=link.getAttribute('href')??'';let url:URL;try{url=new URL(original,glossary)}catch{link.removeAttribute('href');return;}
   if(!['http:','https:'].includes(url.protocol)){link.removeAttribute('href');return;}
   if(url.hostname==='developers.google.com'&&/^\/machine-learning\/glossary(?:\.md\.txt)?\/?$/.test(url.pathname)&&url.hash){const key=decodeURIComponent(url.hash.slice(1));const i=anchors[key];if(i!==undefined){link.dataset.termIndex=String(i);link.href=`#glossary-term-${i}`;link.title='Read this term in AI Turning World';link.removeAttribute('target');return;}}
   if(original.startsWith('#'))url=new URL(url.hash,glossary);
   url.pathname=url.pathname.replace(/\.md\.txt$/,'');link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';
  });
  root.querySelectorAll<HTMLImageElement>('img').forEach(image=>{
   const src=image.getAttribute('src')??'';if(!src.startsWith('/glossary-assets/')){try{const url=new URL(src,glossary);if(url.protocol!=='https:'){image.remove();return;}image.src=url.href}catch{image.remove();return;}}
   image.loading='lazy';image.decoding='async';image.classList.add('glossary-graph');image.removeAttribute('width');image.removeAttribute('height');image.tabIndex=0;image.setAttribute('role','button');image.title='Open the full-size graph';image.setAttribute('aria-label',`Open full-size graph: ${image.alt||'Glossary illustration'}`);
  });
  root.querySelectorAll('table').forEach(table=>{const wrap=document.createElement('div');wrap.className='table-scroll';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Scrollable example table');table.replaceWith(wrap);wrap.appendChild(table)});
  // Typeset text nodes only, keeping links, diagrams and table structure intact.
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(node){return node.parentElement?.closest('pre,code,.katex')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});const nodes:Text[]=[];while(walker.nextNode())nodes.push(walker.currentNode as Text);
  for(const node of nodes){const text=node.data;const pattern=/\$\$([\s\S]*?)\$\$|\\{1,3}\[([\s\S]*?)\\{1,3}\]|\\{1,2}\(([\s\S]*?)\\{1,2}\)|(?<!\$)\$(?!\$)([^$\n]+)\$(?!\$)/g;let from=0,found=false;const fragment=document.createDocumentFragment();for(const match of text.matchAll(pattern)){found=true;fragment.append(text.slice(from,match.index));const display=match[1]!==undefined||match[2]!==undefined;const span=document.createElement('span');span.className=display?'math-display':'math-inline';katex.render(normalizeLatex(match[1]??match[2]??match[3]??match[4]),span,{displayMode:display,output:'htmlAndMathml',throwOnError:false,strict:false,trust:false});fragment.append(span);from=match.index!+match[0].length;}if(found){fragment.append(text.slice(from));node.replaceWith(fragment)}}
  const failed=(event:Event)=>{const image=event.target;if(!(image instanceof HTMLImageElement))return;const notice=document.createElement('p');notice.className='media-unavailable';notice.textContent=`Graph unavailable: ${image.alt||'Open the original definition to view it.'}`;image.replaceWith(notice)};
  root.addEventListener('error',failed,true);return()=>root.removeEventListener('error',failed,true);
 },[entry,safe]);
 const [graph,setGraph]=useState<{src:string;alt:string}|null>(null);
 useEffect(()=>setGraph(null),[name]);
 useEffect(()=>{if(!graph)return;const close=(e:KeyboardEvent)=>{if(e.key==='Tab'){e.preventDefault();document.querySelector<HTMLButtonElement>('.graph-close')?.focus()}if(e.key==='Escape'){e.stopImmediatePropagation();setGraph(null)}};document.addEventListener('keydown',close,true);return()=>document.removeEventListener('keydown',close,true)},[graph]);
 function activate(target:EventTarget|null){if(!(target instanceof Element))return;const link=target.closest<HTMLAnchorElement>('a[data-term-index]');if(link){onTerm(Number(link.dataset.termIndex));return;}const image=target.closest<HTMLImageElement>('img.glossary-graph');if(image)setGraph({src:image.src,alt:image.alt});}
 return <><div className="full-definition rich-definition" ref={ref} onClick={e=>{if((e.target as Element).closest('a[data-term-index],img.glossary-graph'))e.preventDefault();activate(e.target)}} onKeyDown={e=>{if((e.key==='Enter'||e.key===' ')&&e.target instanceof HTMLImageElement){e.preventDefault();activate(e.target)}}} dangerouslySetInnerHTML={{__html:safe}}/>{!entry&&<div className="full-definition"><MathText text={fallback}/></div>}{entry?.videos.map(video=><EmbeddedVideo key={video.id} video={video}/>)}{graph&&<div className="graph-lightbox" role="dialog" aria-modal="true" aria-label="Full-size glossary graph"><button autoFocus onClick={()=>setGraph(null)} className="graph-close">Close graph</button><img src={graph.src} alt={graph.alt}/><p>{graph.alt}</p></div>}<p className="content-credit">Definitions and diagrams: <a href={`${glossary}#${entry?.anchor??''}`} target="_blank" rel="noopener noreferrer">Google Machine Learning Glossary</a>. <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>; code examples: Apache 2.0.</p></>;
}
