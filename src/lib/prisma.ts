import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { AsyncLocalStorage } from "node:async_hooks";

const scope=new AsyncLocalStorage<PrismaClient>();
const globalForPrisma=globalThis as unknown as {prisma?:PrismaClient};
function createClient(){return new PrismaClient({adapter:new PrismaNeon({connectionString:process.env.DATABASE_URL??"postgresql://build:build@localhost:5432/qurbi",max:1})});}
function client(){const scoped=scope.getStore();if(scoped)return scoped;if(!globalForPrisma.prisma)globalForPrisma.prisma=createClient();return globalForPrisma.prisma;}
export const prisma=new Proxy({} as PrismaClient,{get(_target,prop){const db=client();const val=Reflect.get(db,prop,db);return typeof val==="function"?val.bind(db):val;}});
export async function withDatabase<T>(fn:()=>Promise<T>):Promise<T>{
 if(scope.getStore())return fn();
 const db=createClient();
 try{return await scope.run(db,fn)}finally{await db.$disconnect();}
}
