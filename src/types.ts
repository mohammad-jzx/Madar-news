export type Category={id:string;slug:string;nameAr:string;nameEn:string};
export type Article={id:string;slug:string;titleAr:string;titleEn:string;summaryAr:string;summaryEn:string;bodyAr:string;bodyEn:string;imageUrl:string;imageCredit:string;imageCaption:string;videoUrl?:string|null;publishedAt:string;updatedAt:string;views:number;featured:boolean;breaking:boolean;editorPick:boolean;category:Category;author:{nameAr:string;nameEn:string};tags:{tag:{name:string}}[]};
export type HomeData={articles:Article[];categories:Category[];popular:Article[]};
