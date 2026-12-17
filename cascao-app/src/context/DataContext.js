import React,{createContext,useCallback,useContext,useEffect,useMemo,useState} from 'react';
import {api} from '../services/api';
import {authService} from '../services/authService';
import {useAuth} from './AuthContext';

const DataContext=createContext(null);
export const ADICIONAL_EXCLUSIVIDADE=15;
const empty={dogwalkers:[],dogs:[],walks:[]};
const porteOut=v=>({Pequeno:'pequeno','Médio':'medio',Grande:'grande'}[v]||String(v||'medio').toLowerCase());
const nivelOut=v=>({Baixo:'baixo','Médio':'medio',Alto:'alto'}[v]||String(v||'medio').toLowerCase());
const porteIn=v=>({pequeno:'Pequeno',medio:'Médio',grande:'Grande'}[v]||v||'Médio');
const nivelIn=v=>({baixo:'Baixo',medio:'Médio',alto:'Alto'}[v]||v||'Médio');
function mapDog(d){return {...d,porte:porteIn(d.porte),nivelEnergia:nivelIn(d.nivelEnergia),tutorId:d.tutorId};}
function mapWalker(d){return {...d,notaMedia:Number(d.notaMedia||0),totalAvaliacoes:Number(d.totalAvaliacoes||0),precoBase:Number(d.precoBase??30),areaAtuacao:d.areaAtuacao||d.cidade||'',experiencia:d.experiencia||'Informações não cadastradas.',avaliacoes:Array.isArray(d.avaliacoes)?d.avaliacoes:[]};}
function mapWalk(w,user){
 return {...w,tutorNome:w.tutorNome||'',dogwalkerNome:w.dogwalkerNome||'',caoNome:w.caoNome||'',caoPorte:porteIn(w.caoPorte),caoEnergia:nivelIn(w.caoEnergia),duracao:Number(w.duracao),valor:Number(w.valor||0),exclusividade:!!w.exclusividade,avaliacaoTutor:w.avaliacaoTutor||null,avaliacaoDogwalker:w.avaliacaoDogwalker||null};
}
export function DataProvider({children}){
 const {user}=useAuth();
 const [data,setData]=useState(empty);
 const [ready,setReady]=useState(false);
 const [error,setError]=useState('');
 const refresh=useCallback(async()=>{
  if(!user){setData(empty);setReady(true);return;}
  const token=await authService.getToken();
  const [dogs,walks]=await Promise.all([
   user.tipo==='tutor'?api.get('/dogs',token):Promise.resolve([]),
   api.get('/walks/history',token)
  ]);
  let walkers=[];
  if(user.tipo==='tutor') walkers=await api.get('/dogwalkers',token);
  else {
   const pending=await api.get('/walks/pending',token);
   const byId=new Map(walks.map(w=>[w.id,w]));
   pending.forEach(w=>byId.set(w.id,{...byId.get(w.id),...w,status:'pendente'}));
   setData({dogs:[],dogwalkers:[],walks:[...byId.values()].map(w=>mapWalk(w,user))});
   setReady(true);setError('');return;
  }
  setData({dogs:dogs.map(mapDog),dogwalkers:walkers.map(mapWalker),walks:walks.map(w=>mapWalk(w,user))});
  setReady(true);setError('');
 },[user]);
 useEffect(()=>{let active=true;setReady(false);refresh().catch(e=>{if(active){setError(e.message||'Não foi possível carregar os dados.');setData(empty);setReady(true);}});return()=>{active=false};},[refresh]);
 const addDog=useCallback(async(_tutorId,dog)=>{
  const token=await authService.getToken();
  const created=await api.post('/dogs',{nome:dog.nome,raca:dog.raca||null,porte:porteOut(dog.porte),idade:dog.idade===''?null:dog.idade,nivelEnergia:nivelOut(dog.nivelEnergia),restricoes:dog.restricoes||null},token);
  const mapped=mapDog(created);setData(p=>({...p,dogs:[mapped,...p.dogs]}));return mapped;
 },[]);
 const removeDog=useCallback(async(id)=>{
  const token=await authService.getToken();await api.delete('/dogs/'+id,token);setData(p=>({...p,dogs:p.dogs.filter(d=>d.id!==id)}));
 },[]);
 const requestWalk=useCallback(async(tutor,form)=>{
  const token=await authService.getToken();
  const w=await api.post('/walks',{dogwalkerId:form.dogwalkerId,caoId:form.caoId,data:form.data,horaInicio:form.horaInicio,duracao:form.duracao,local:form.local,exclusividade:form.exclusividade,valor:form.valor},token);
  await refresh();return w.id;
 },[refresh]);
 const setWalkStatus=useCallback(async(id,status)=>{
  const token=await authService.getToken();
  if(status==='aceito'||status==='recusado') await api.put('/walks/'+id+'/respond',{decision:status==='aceito'?'accept':'reject'},token);
  else if(status==='em_andamento') await api.put('/walks/'+id+'/start',{},token);
  else if(status==='realizado') await api.put('/walks/'+id+'/finish',{},token);
  else if(status==='cancelado') await api.put('/walks/'+id+'/cancel',{},token);
  await refresh();
 },[data.walks,refresh]);
 const submitReview=useCallback(async(id,autorTipo,{nota,comentario})=>{
  const token=await authService.getToken();await api.post('/walks/'+id+'/review',{nota,comentario},token);await refresh();
 },[refresh]);
 const getAvailability=useCallback(async()=>{const token=await authService.getToken();return api.get('/dogwalkers/availability',token);},[]);
 const saveAvailability=useCallback(async(value)=>{const token=await authService.getToken();return api.put('/dogwalkers/availability',value,token);},[]);
 const resetData=useCallback(()=>refresh(),[refresh]);
 const value=useMemo(()=>({...data,ready,error,refresh,addDog,removeDog,requestWalk,setWalkStatus,submitReview,getAvailability,saveAvailability,resetData}),[data,ready,error,refresh,addDog,removeDog,requestWalk,setWalkStatus,submitReview,getAvailability,saveAvailability,resetData]);
 return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
export function useData(){const ctx=useContext(DataContext);if(!ctx)throw new Error('useData precisa ser usado dentro de um DataProvider');return ctx;}
