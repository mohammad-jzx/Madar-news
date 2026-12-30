import {editorialRouter} from './editor';
import express from 'express';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
if(existsSync('.env') && process.loadEnvFile) process.loadEnvFile('.env');
import {PrismaClient} from '@prisma/client';
import {z} from 'zod';
const db=new PrismaClient();
const app=express();
app.use(express.json({limit:'1mb'}));
if(process.env.NODE_ENV !== 'production') app.use('/api/editor',editorialRouter(db));
const include={category:true,author:true,tags:{include:{tag:true}}} as const;
const live=()=>({status:{in:['PUBLISHED','SCHEDULED'] as ('PUBLISHED'|'SCHEDULED')[]},publishedAt:{lte:new Date()}});
app.get('/api/home',async (_req,res)=>{
  const where={...live(),publishedAt:{lte:new Date()}};
  const [articles,categories,popular]=await Promise.all([
    db.article.findMany({where,include,orderBy:{publishedAt:'desc'},take:60}),
    db.category.findMany({orderBy:{position:'asc'}}),
    db.article.findMany({where,include,orderBy:{views:'desc'},take:5})
  ]);
  res.json({articles,categories,popular});
});
app.get('/api/categories',async (_req,res)=>res.json(await db.category.findMany({orderBy:{position:'asc'}})));
app.get('/api/articles',async (req,res)=>{
  const parsed=z.object({q:z.string().max(200).optional(),category:z.string().optional(),from:z.string().date().optional(),to:z.string().date().optional(),page:z.coerce.number().int().min(1).max(10000).default(1)}).safeParse(req.query);
  if(!parsed.success){res.status(400).json({error:'Invalid query'});return}
  const {q,category,page,from,to}=parsed.data;
  const where={...live(),publishedAt:{lte:to?new Date(Math.min(new Date(to+'T23:59:59.999Z').getTime(),Date.now())):new Date(),...(from?{gte:new Date(from+'T00:00:00.000Z')}:{})},...(category?{category:{slug:category}}:{}),...(q?{OR:[{titleAr:{contains:q,mode:'insensitive' as const}},{titleEn:{contains:q,mode:'insensitive' as const}},{bodyAr:{contains:q,mode:'insensitive' as const}},{bodyEn:{contains:q,mode:'insensitive' as const}},{category:{nameAr:{contains:q}}},{category:{nameEn:{contains:q,mode:'insensitive' as const}}},{author:{nameAr:{contains:q}}},{author:{nameEn:{contains:q,mode:'insensitive' as const}}},{tags:{some:{tag:{name:{contains:q}}}}}]}:{})};
  const [items,total]=await Promise.all([db.article.findMany({where,include,orderBy:{publishedAt:'desc'},skip:(page-1)*12,take:12}),db.article.count({where})]);
  res.json({items,total,page});
});
app.get('/api/articles/:slug',async (req,res)=>{
 const item=await db.article.findFirst({where:{slug:req.params.slug,...live()},include});
 if(!item){res.status(404).json({error:'Article not found'});return}
 await db.article.update({where:{id:item.id},data:{views:{increment:1}}});
 const related=await db.article.findMany({where:{...live(),categoryId:item.categoryId,id:{not:item.id}},include,take:4,orderBy:{publishedAt:'desc'}});
 const [previous,next]=await Promise.all([
 db.article.findFirst({where:{...live(),publishedAt:{lt:item.publishedAt!}},select:{slug:true,titleAr:true,titleEn:true},orderBy:{publishedAt:'desc'}}),
 db.article.findFirst({where:{...live(),publishedAt:{gt:item.publishedAt!,lte:new Date()}},select:{slug:true,titleAr:true,titleEn:true},orderBy:{publishedAt:'asc'}})
 ]);
 res.json({item,related,previous,next});
});
app.post('/api/newsletter',async (req,res)=>{
 const parsed=z.object({email:z.string().email().max(254)}).safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:'Invalid email'});return}
 await db.newsletterSubscriber.upsert({where:{email:parsed.data.email.toLowerCase()},create:{email:parsed.data.email.toLowerCase()},update:{}});
 res.status(201).json({ok:true});
});
app.get('/robots.txt',(_req,res)=>res.type('text/plain').send('User-agent: *\nAllow: /\n'));
app.get('/sitemap.xml',async (req,res)=>{
 const articles=await db.article.findMany({where:live(),select:{slug:true,updatedAt:true}});
 const origin=process.env.PUBLIC_URL || req.protocol+'://'+req.get('host');
 res.type('application/xml').send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+articles.map(a=>'<url><loc>'+origin+'/article/'+encodeURIComponent(a.slug)+'</loc><lastmod>'+a.updatedAt.toISOString()+'</lastmod></url>').join('')+'</urlset>');
});
app.use((err:unknown,_req:express.Request,res:express.Response,_next:express.NextFunction)=>{console.error(err);res.status(500).json({error:'Unable to complete request'})});
if(process.env.NODE_ENV==='production'){
 app.use(express.static(resolve('dist')));
 app.use((req,res,next)=>{if(req.method==='GET'&&!req.path.startsWith('/api/')&&!req.path.includes('.'))res.sendFile(resolve('dist/index.html'));else next()});
}
app.listen(Number(process.env.PORT||3001),'127.0.0.1',()=>console.log('Content API ready'));

