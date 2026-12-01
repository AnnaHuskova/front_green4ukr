import { supabase } from '../lib/supabase'
import type { Lecture, LectureCatalogueItem, LectureFormData, MaterialType } from '../types/lecture'
export async function getCatalogue(): Promise<LectureCatalogueItem[]> {
 const {data,error}=await supabase.rpc('get_lecture_catalogue'); if(error) throw error; return data ?? []
}
export async function getLectures(): Promise<Lecture[]> {
 const {data,error}=await supabase.from('lectures').select('*').order('sort_order'); if(error) throw error; return data ?? []
}
export async function saveLecture(values: LectureFormData, id?: string): Promise<Lecture> {
 const query=id ? supabase.from('lectures').update(values).eq('id',id) : supabase.from('lectures').insert(values)
 const {data,error}=await query.select().single(); if(error) throw error; return data
}
export async function materialUrl(id:string,type:MaterialType): Promise<string> {
 const {data,error}=await supabase.functions.invoke('get-material-url',{body:{lecture_id:id,material_type:type}}); if(error) throw error; if(!data?.url) throw new Error('Missing URL'); return data.url
}
export async function uploadMaterial(id:string,type:MaterialType,file:File): Promise<Lecture> {
 const content_type=type==='video'?'video/mp4':'application/pdf'
 const {data,error}=await supabase.functions.invoke('create-upload-url',{body:{lecture_id:id,material_type:type,content_type,file_size:file.size}})
 if(error) throw error
 const response=await fetch(data.upload_url,{method:'PUT',headers:{'Content-Type':content_type},body:file}); if(!response.ok) throw new Error(`Upload failed: ${response.status}`)
 const result=await supabase.functions.invoke('complete-upload',{body:{lecture_id:id,material_type:type,object_key:data.object_key}}); if(result.error) throw result.error; return result.data.lecture
}
