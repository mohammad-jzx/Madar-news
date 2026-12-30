import {Router} from 'express';
import {PrismaClient,Prisma} from '@prisma/client';
import {z} from 'zod';
export function editorialRouter(db:PrismaClient){
 const r=Router();
 const category=z.object({slug:z.string().min(1).max(80).regex(/^[a-z0-9-]+$/),nameAr:z.string().min(1).max(100),nameEn:z.string().min(1).max(100),position:z.number().int().default(0)});
 const story=z.object({slug:z.string().min(1).max(150).regex(/^[a-z0-9-]+$/),titleAr:z.string().min(1).max(300),titleEn:z.string().min(1).max(300),summaryAr:z.string().max(1000),summaryEn:z.string().max(1000),bodyAr:z.string().max(200000),bodyEn:z.string().max(200000),imageUrl:z.string().url(),videoUrl:z.string().url().nullable().optional(),tagNames:z.array(z.string().min(1).max(80)).max(12).default([]),imageCredit:z.string().max(300).default(''),imageCaption:z.string().max(300).default(''),categoryId:z.string().min(1),status:z.enum(['DRAFT','SCHEDULED','PUBLISHED']),publishedAt:z.string().datetime().nullable(),featured:z.boolean(),breaking:z.boolean(),editorPick:z.boolean()});
 function content(input:z.infer<typeof story>,replace=false){
  const {tagNames,publishedAt,...fields}=input;
  const names=[...new Set(tagNames.map(t=>t.trim()).filter(Boolean))];
  const tags={...(replace?{deleteMany:{}}:{}),create:names.map(name=>({tag:{connectOrCreate:{where:{name},create:{name}}}}))};
  return {...fields,publishedAt:publishedAt?new Date(publishedAt):fields.status==='PUBLISHED'?new Date():null,tags} satisfies Omit<Prisma.ArticleUncheckedCreateInput,'authorId'>;
 }
 r.get('/overview',async (_q,s)=>{
  const [counts,views,categories,recent,subscribers]=await Promise.all([
   db.article.groupBy({by:['status'],_count:{_all:true}}),
   db.article.aggregate({_sum:{views:true}}),
   db.category.findMany({include:{_count:{select:{articles:true}}},orderBy:{position:'asc'}}),
   db.article.findMany({select:{id:true,titleAr:true,updatedAt:true},orderBy:{updatedAt:'desc'},take:5}),
   db.newsletterSubscriber.count()
  ]);
  s.json({counts,views:views._sum.views||0,categories:categories.map(c=>({name:c.nameAr,count:c._count.articles})),recent,subscribers});
 });
 r.get('/articles',async (_q,s)=>s.json(await db.article.findMany({include:{category:true,tags:{include:{tag:true}}},orderBy:{updatedAt:'desc'}})));
 r.post('/articles',async (q,s)=>{const p=story.safeParse(q.body);if(!p.success){s.status(400).json({error:'Invalid article'});return}const author=await db.author.upsert({where:{id:'demo-editorial'},create:{id:'demo-editorial',nameAr:'مكتب التحرير',nameEn:'Editorial desk'},update:{}});s.status(201).json(await db.article.create({data:{...content(p.data),authorId:author.id}}))});
 r.put('/articles/:id',async (q,s)=>{const p=story.safeParse(q.body);if(!p.success){s.status(400).json({error:'Invalid article'});return}s.json(await db.article.update({where:{id:q.params.id},data:content(p.data,true)}))});
 r.delete('/articles/:id',async (q,s)=>{await db.article.delete({where:{id:q.params.id}});s.sendStatus(204)});
 r.post('/categories',async(q,s)=>{const p=category.safeParse(q.body);if(!p.success){s.status(400).json({error:'Invalid category'});return}s.status(201).json(await db.category.create({data:p.data}))});
 r.put('/categories/:id',async(q,s)=>{const p=category.safeParse(q.body);if(!p.success){s.status(400).json({error:'Invalid category'});return}s.json(await db.category.update({where:{id:q.params.id},data:p.data}))});
 r.delete('/categories/:id',async(q,s)=>{await db.category.delete({where:{id:q.params.id}});s.sendStatus(204)});
 return r;
}

