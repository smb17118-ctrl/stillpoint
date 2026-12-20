import type { Server } from "node:http";
export function serve(port?:number,base?:string):Promise<{server:Server;url:string}>;
