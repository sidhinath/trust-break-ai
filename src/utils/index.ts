export function createPageUrl(pageName: string) {
    return '/' + pageName.replace(/ /g, '-');
}

export { formatShareMessage } from './share';

