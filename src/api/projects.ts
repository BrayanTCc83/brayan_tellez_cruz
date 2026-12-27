import Config from "../common/config/Config";
import type { ILangSupport, IProject } from "../interface/LangSupport";
import type { IProjectFull } from "../interface/Project";

export const GetLatestProjects = async ({ lang }: ILangSupport ): Promise<IProject[]> => {
    return fetch(`${Config.HOST_URL}/api/projects/latest/${lang}`)
        .then( res => res.ok ? res.json() : {error: res.statusText} )
        .catch( _ => [] as IProject[]);
}

export const GetAllProjects = async ({ lang }: ILangSupport ): Promise<IProject[]> => {
    return fetch(`${Config.HOST_URL}/api/projects/all/${lang}`)
        .then( res => res.ok ? res.json() : {error: res.statusText} )
        .catch( _ => [] as IProject[]);
}

export const GetProjectImages = async ({ id }: { id: string } ): Promise<string[]> => {
    return fetch(`${Config.HOST_URL}/api/projects/${id}/images`)
        .then( res => res.ok ? res.json() : {error: res.statusText} )
        .catch( _ => [] as string[]);
}

export const GetProject = async ({ lang, id }: ILangSupport & { id: string } ): Promise<IProjectFull> => {
    return fetch(`${Config.HOST_URL}/api/projects/${id}/${lang}`)
        .then( res => res.ok ? res.json() : {error: res.statusText} )
        .catch( _ => ({}) as IProjectFull);
}