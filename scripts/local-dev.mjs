import EmbeddedPostgres from 'embedded-postgres';
import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
const pg=new EmbeddedPostgres({databaseDir:resolve('.local-db-utf8'),user:'postgres',password:'local-development',port:55432,persistent:true,initdbFlags:['--encoding=UTF8','--locale=C'],autoRehydrateSymlinks:true,onLog:()=>{}});
const env={...process.env,DATABASE_URL:'postgresql://postgres:local-development@127.0.0.1:55432/almadar?schema=public',PORT:'3001'};
const children=[];
let stopping=false;
async function stop(code=0){if(stopping)return;stopping=true;for(const child of children)child.kill();await pg.stop().catch(()=>{});process.exit(code)}
process.on('SIGINT',()=>void stop());process.on('SIGTERM',()=>void stop());
function run(file,args=[]){return new Promise((ok,fail)=>{const p=spawn(process.execPath,[file,...args],{stdio:'inherit',env});p.on('exit',code=>code===0?ok():fail(Error(file+' exited '+code)));p.on('error',fail)})}
function serve(file,args=[]){const p=spawn(process.execPath,[file,...args],{stdio:'inherit',env});children.push(p);p.on('exit',code=>{if(!stopping)void stop(code||1)})}
try{
 if(!existsSync('.local-db-utf8/PG_VERSION'))await pg.initialise();
 await pg.start();
 const client=pg.getPgClient();await client.connect();
 const found=await client.query("SELECT 1 FROM pg_database WHERE datname = 'almadar'");await client.end();
 if(!found.rowCount)await pg.createDatabase('almadar');
 await run('node_modules/prisma/build/index.js',['migrate','deploy']);
 await run('node_modules/tsx/dist/cli.mjs',['prisma/seed.ts']);
 serve('node_modules/tsx/dist/cli.mjs',['server/index.ts']);
 serve('node_modules/vite/bin/vite.js',['--host','127.0.0.1','--port','4173','--strictPort']);
}catch(e){console.error(e);await stop(1)}



