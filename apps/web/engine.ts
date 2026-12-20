import selected from "../../results/classical.json" with {type:"json"};
import {classical,type Setting} from "../../packages/core/filters.ts";
import {gap,hit, type Target,type Point} from "../../packages/core/math.ts";

export const engine=(strength:number)=>classical(selected.winner as Setting,strength);
export const methodText=`<strong>Estimate the shake.</strong> This preview uses the ${selected.winner.method} filter selected on validation recordings. Learned models are still in development.`;
export const policyText='<strong>You click.</strong> The outline marks a nearby control. Only direct hits count in this preview.';
export function intent(path:Point[],targets:Target[]){
 const p=path[path.length-1];
 if(!p)return undefined;
 return [...targets].sort((a,b)=>gap(p,a)-gap(p,b)).find(t=>gap(p,t)<45);
}
export function resolve(press:Point,release:Point,targets:Target[],_path:Point[],_on:boolean){
 const down=hit(press,targets);
 return {selected:down&&down===hit(release,targets)?down.id:undefined,rescued:false};
}
