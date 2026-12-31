import {Effect,Schema,Context,Layer,Schedule} from 'effect';
import issuesJson from '../data/issues.json';
import actionsJson from '../data/actions.json';
/** Effect subsystem: Schema-validated data, typed errors, service/layer, audit program. */
export const IssueSchema=Schema.Struct({name:Schema.String,slug:Schema.String,level:Schema.String,decider:Schema.String,
 score:Schema.Number,preempted:Schema.String,objective:Schema.String,fact:Schema.String,action:Schema.String,dossier_slug:Schema.String});
export const ActionSchema=Schema.Struct({title:Schema.String,when:Schema.String,level:Schema.String,virtual:Schema.Boolean,
 score:Schema.Number,who:Schema.String,link:Schema.String,kind:Schema.optional(Schema.String)});
export type Issue=Schema.Schema.Type<typeof IssueSchema>;
export class DataError extends Error{readonly _tag='DataError';constructor(readonly source:string,cause:unknown){super(`POLIS data invalid: ${source}: ${String(cause)}`)}}
const decode=(schema:any,source:string,data:unknown)=>
 Effect.try({try:()=>Schema.decodeUnknownSync(schema)(data),catch:e=>new DataError(source,e)});
export class PolisData extends Context.Service<PolisData,{issues:()=>Effect.Effect<Issue[],DataError>,actions:()=>Effect.Effect<any[],DataError>}>()('PolisData'){}
export const PolisDataLive=Layer.succeed(PolisData,{
 issues:()=>decode(Schema.Array(IssueSchema),'issues.json',issuesJson) as Effect.Effect<Issue[],DataError>,
 actions:()=>decode(Schema.Array(ActionSchema),'actions.json',actionsJson) as Effect.Effect<any[],DataError>});
export const validatedIssues=():Issue[]=>Effect.runSync(Effect.provide(Effect.flatMap(PolisData,d=>d.issues()),PolisDataLive));
/** Citizen audit trail as an Effect program: append with retry schedule, localStorage sink. */
export interface AuditEntry{at:string,kind:string,label:string,ref?:string}
export const seedAudit:AuditEntry[]=[{at:'2026-12-29T16:19:00-05:00',kind:'comment',label:'Gwinnett 2027 budget comment submitted',ref:'confirmation 90164'}];
export const loadAudit=():AuditEntry[]=>{try{return [...seedAudit,...JSON.parse(localStorage.getItem('polis-audit')||'[]')]}catch{return seedAudit}};
export const appendAudit=(e:AuditEntry)=>Effect.runPromise(
 Effect.try({try:()=>{const cur=JSON.parse(localStorage.getItem('polis-audit')||'[]');cur.push(e);localStorage.setItem('polis-audit',JSON.stringify(cur));return e},
  catch:err=>new DataError('audit-log',err)}).pipe(Effect.retry(Schedule.recurs(2))));
