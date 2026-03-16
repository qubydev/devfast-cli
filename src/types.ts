export interface TemplateResponse {
    id: string;
    title: string;
    description: string;
    technologies: string[];
    trusted: boolean;
    nextSteps?: string;
    downloads: number;
    githubURL: string;
    error?: string;
    message?: string;
}