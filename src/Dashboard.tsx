import React,{useEffect,useState} from 'react';
import {ResponsiveContainer,BarChart,Bar,XAxis,YAxis,Tooltip} from 'recharts';
type Overview={counts:{status:string;_count:{_all:number}}[];views:number;categories:{name:string;count:number}[];recent:{id:string;titleAr:string;updatedAt:string}[];subscribers:number};
export default function Dashboard(){
 const [data,setData]=useState<Overview>();const [error,setError]=useState(false);
 useEffect(()=>{fetch('/api/editor/overview').then(r=>{if(!r.ok)throw Error();return r.json()}).then(setData).catch(()=>setError(true))},[]);
 if(error)return <p role="status">تعذر تحميل الإحصاءات</p>;
 if(!data)return <p>جارٍ تحميل الإحصاءات…</p>;
 const count=(status:string)=>data.counts.find(c=>c.status===status)?._count._all||0;
 return <section><div className="metrics">{[['المنشور',count('PUBLISHED')],['المسودات',count('DRAFT')],['المجدول',count('SCHEDULED')],['المشاهدات',data.views],['المشتركون',data.subscribers]].map(([label,value])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
 <h2>المقالات حسب القسم</h2><div dir="ltr" style={{height:260}}><ResponsiveContainer width="100%" height="100%"><BarChart data={data.categories}><XAxis dataKey="name" tick={{fontSize:11}}/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="count" fill="#b52230" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div>
 <h2>آخر التعديلات</h2>{data.recent.map(a=><div className="editor-row" key={a.id}><span>{a.titleAr}</span><small>{new Date(a.updatedAt).toLocaleDateString('ar')}</small></div>)}</section>
}
