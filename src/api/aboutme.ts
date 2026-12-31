import Config from "../common/config/Config";
import type { IAbout, ILangSupport, IProject } from "../interface/LangSupport";

export const AboutMe = async ({ lang }: ILangSupport): Promise<IAbout> => {
    return fetch(`${Config.HOST_URL}/api/about/${lang}`)
        .then( res => res.ok ? res.json() : {error: res.statusText} )
        .catch( _ => ({
            content: {
                description: [],
                header: ''
            },
            credentials: '',
            meta: {
                description: '',
                image: '',
                url: ''
            },
            skills: {},
            hobbies: {}
        }) as IAbout);
}

export const MainProject = async ({ lang }: ILangSupport): Promise<IProject> => {
    return fetch(`${Config.HOST_URL}/api/mainproject/${lang}`)
        .then( res => res.ok ? res.json() : {error: res.statusText} )
        .catch( _ => ({
            description: [],
            name: '',
            subname: '',
            technologies: [],
            urlgit: '',
            urlweb: ''
        }) as unknown as IProject);
}

export const MainProjectImages = async (params?: ILangSupport): Promise<string[]> => {
    const query = params ? `?lang=${encodeURIComponent(params.lang)}` : "";
    return fetch(`${Config.HOST_URL}/api/mainproject/images${query}`)
        .then( res => res.ok ? res.json() : {error: res.statusText} )
        .catch( _ => []);
}