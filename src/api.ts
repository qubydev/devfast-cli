import axios from 'axios';
import { TemplateResponse } from './types.js';

const API_BASE = process.env.NODE_ENV === 'development'
    ? 'http://localhost:3000'
    : 'https://getdevfast.vercel.app';


export async function fetchTemplate(id: string): Promise<TemplateResponse> {
    try {
        const { data } = await axios.get(`${API_BASE}/api/cli/template`, {
            params: { id }
        });
        return data;
    } catch (err: any) {
        return {
            id: '',
            title: '',
            description: '',
            technologies: [],
            trusted: false,
            nextSteps: '',
            downloads: 0,
            githubURL: '',
            error: err.response?.data?.error || 'Server unreachable',
            message: err.response?.data?.message || 'An error occurred while fetching the template.'
        };
    }
}