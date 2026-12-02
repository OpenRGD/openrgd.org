export type SiteCode = 'openrgd'|'italiarobotica'|'robotchronograf'
export interface ResearchTerm {id:string;facet:'subject'|'method';labels:{en:string;it:string}}
export interface ResearchSite {code:SiteCode;name:string;origin:string;language:string;scope:string}
export interface ResearchSeries {id:string;code:string;titles:{en:string;it:string};custodian_site:SiteCode;description:string}
export interface ResearchStudy {
 study_id:string;series_id:string;version:string;title:string;subtitle:string;language:string;
 canonical_site:SiteCode;canonical_path:string;manuscript_date:string;scientific_status:string;evidence_types:string[];
 peer_reviewed:boolean;physical_validation:boolean;topic_ids:string[];method_ids:string[];
 technical_reference:{repository:string;commit:string;path:string;visibility:string};
 related_studies:{type:string;target_study_id:string}[];
 affinities:{site:SiteCode;topic_ids:string[];perspective:string;state:string}[];
 attribution:{status:string;display_name:string};reuse_license:{status:string;proposed_spdx:string;granted_spdx:string|null};
 release:{status:string;public_review:boolean;approved_at:string|null;published_at:string|null};
 publication_rights_note:string;doi:string|null;
}
export interface ResearchRegistry {profile:string;taxonomy:{id:string;version:string;custodian_site:SiteCode;terms:ResearchTerm[]};sites:ResearchSite[];series:ResearchSeries[];studies:ResearchStudy[]}
export function siteFor(r:ResearchRegistry,code:string):ResearchSite|null;
export function studyForPath(r:ResearchRegistry,path:string):ResearchStudy|null;
export function paperUrl(s:ResearchStudy):string;
export function canonicalUrl(r:ResearchRegistry,s:ResearchStudy):string;
export function isReleased(s:ResearchStudy,now?:number):boolean;
export function isPublicReview(s:ResearchStudy):boolean;
export function publicStudies(r:ResearchRegistry,site:string,topic?:string|null,now?:number):ResearchStudy[];
export function reviewStudies(r:ResearchRegistry,site:string,topic?:string|null):ResearchStudy[];
export function listedBlogPath(r:ResearchRegistry,path:string,now?:number):boolean;
export function browsableBlogPath(r:ResearchRegistry,path:string,now?:number):boolean;
export function validateEditorialRegistry(r:ResearchRegistry):{studies:number;terms:number;series:number;sites:number};
