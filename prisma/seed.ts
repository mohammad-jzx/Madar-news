import {PrismaClient} from '@prisma/client';
const db=new PrismaClient();
const categories=[
 ['local','محليات','Local'],['world','العالم','World'],['politics','سياسة','Politics'],['economy','اقتصاد','Economy'],['technology','تقنية','Technology'],['sports','رياضة','Sports'],['health','صحة','Health'],['education','تعليم','Education'],['culture','ثقافة','Culture'],['science','علوم','Science'],['business','أعمال','Business']
];
const photos=[
 'photo-1519501025264-65ba15a82390','photo-1486406146926-c627a92ad1ab','photo-1497435334941-8c899ee9e8e9','photo-1518770660439-4636190af475','photo-1446776811953-b23d57bd21aa','photo-1464822759023-fed622ff2c3b','photo-1504711434969-e33886168f5c','photo-1500530855697-b586d89ba3ee','photo-1514924013411-cbf25faa35bb','photo-1532094349884-543bc11b234d','photo-1521737711867-e3b97375f902','photo-1529107386315-e1a2ed48a620'
];
const stories=[
 ['local','المدن العربية ترسم ملامح مستقبل حضري أكثر استدامة','Arab cities shape a more sustainable urban future','مشروعات جديدة تعيد التفكير في النقل والمساحات العامة وجودة الحياة في المدن.','New projects are rethinking transport, public spaces and urban quality of life.'],
 ['economy','أسواق المنطقة تتابع آفاق النمو والاستثمار للعام المقبل','Regional markets look ahead to growth and investment','توقعات متفائلة تدعمها مشاريع البنية التحتية وتنويع الاقتصاد.','Infrastructure projects and diversification support a positive outlook.'],
 ['technology','الذكاء الاصطناعي يعيد تشكيل مستقبل الأعمال','AI is reshaping the future of business','شركات تستكشف أدوات جديدة لتحسين الإنتاجية وتطوير الخدمات.','Companies are exploring new tools to improve productivity and services.'],
 ['world','قادة العالم يناقشون أولويات التعاون المناخي','World leaders discuss climate cooperation priorities','مباحثات دولية تركز على التمويل والتحول نحو الطاقة النظيفة.','International talks focus on financing and the transition to clean energy.'],
 ['science','بعثة علمية جديدة تستعد لاستكشاف الفضاء','New scientific mission prepares to explore space','فريق من الباحثين يضع اللمسات الأخيرة على برنامج الرصد.','Researchers are putting the finishing touches on the observation program.'],
 ['culture','مهرجان ثقافي يحتفي بفنون المنطقة وتراثها','Cultural festival celebrates regional arts and heritage','برنامج متنوع يجمع المعارض والندوات والعروض الفنية.','The program brings together exhibitions, talks and performances.'],
 ['health','دراسات حديثة تسلط الضوء على أهمية الصحة الوقائية','New studies highlight the importance of preventive health','خبراء يؤكدون دور العادات اليومية في دعم الصحة العامة.','Experts emphasize the role of daily habits in public health.'],
 ['education','مبادرات تعليمية توسع فرص التعلم الرقمي','Education initiatives expand digital learning opportunities','برامج جديدة تدعم المعلمين والطلاب في استخدام التقنيات الحديثة.','New programs support teachers and students using modern technology.'],
 ['sports','الفرق تستعد لمنافسات الموسم الرياضي الجديد','Teams prepare for the new sports season','تدريبات مكثفة استعداداً لانطلاق المنافسات المقبلة.','Teams are training ahead of the upcoming competitions.'],
 ['business','شركات ناشئة تتوسع في أسواق جديدة','Startups expand into new markets','فرص استثمارية جديدة تدفع نمو قطاع ريادة الأعمال.','New investment opportunities are driving entrepreneurship.'],
 ['politics','اجتماع إقليمي يبحث سبل تعزيز التعاون المشترك','Regional meeting explores closer cooperation','مناقشات حول الشراكات وتبادل الخبرات بين المؤسسات.','Discussions cover partnerships and the exchange of expertise.'],
 ['local','المساحات العامة الجديدة تستقطب زوار المدينة','New public spaces attract city visitors','تفتح المبادرات المحلية آفاقاً جديدة للأنشطة المجتمعية.','Local initiatives create new opportunities for community activities.']
];
async function main(){
 const cats=new Map<string,string>();
 for(let i=0;i<categories.length;i++){const [slug,nameAr,nameEn]=categories[i];const c=await db.category.upsert({where:{slug},create:{slug,nameAr,nameEn,position:i},update:{nameAr,nameEn,position:i}});cats.set(slug,c.id)}
 const author=await db.author.upsert({where:{id:'demo-editorial'},create:{id:'demo-editorial',nameAr:'مكتب التحرير',nameEn:'Editorial desk'},update:{}});
 for(let i=0;i<stories.length;i++){const [category,titleAr,titleEn,summaryAr,summaryEn]=stories[i];const slug='daily-report-'+(i+1);const publishedAt=new Date(Date.now()-(i+1)*3600000);
 await db.article.upsert({where:{slug},create:{slug,titleAr,titleEn,summaryAr,summaryEn,bodyAr:summaryAr+'\n\nيتابع فريق التحرير تطورات هذا الموضوع ويقدم تحديثات مع توفر معلومات إضافية.',bodyEn:summaryEn+'\n\nThe editorial desk will continue to follow developments and provide updates as more information becomes available.',imageUrl:'https://images.unsplash.com/'+photos[i]+'?auto=format&fit=crop&w=1600&q=85',imageCredit:'Unsplash',imageCaption:titleAr,status:'PUBLISHED',featured:i===0,breaking:i===1||i===3,editorPick:i>=4&&i<=7,publishedAt,views:1240-i*67,categoryId:cats.get(category)!,authorId:author.id},update:{}});
 const name=['المدن','الاقتصاد','التقنية','المناخ','الفضاء','الثقافة','الصحة','التعليم','الرياضة','الأعمال','السياسة','المدن'][i];
 const tag=await db.tag.upsert({where:{name},create:{name},update:{}});
 const article=await db.article.findUniqueOrThrow({where:{slug}});
 await db.articleTag.upsert({where:{articleId_tagId:{articleId:article.id,tagId:tag.id}},create:{articleId:article.id,tagId:tag.id},update:{}});
 }
}
main().finally(()=>db.$disconnect());
