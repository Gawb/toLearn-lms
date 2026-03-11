// getEmbedUrl removed from here, moved to bottom with Drive support

export const getYouTubeEmbedUrl = (url: string): string | null => {
    const youtubeRegex = new RegExp(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
    const match = url.match(youtubeRegex);

    if (match && match[1]) {
        return `https://www.youtube.com/embed/${match[1]}`;
    }

    return null;
};

export const getYoutubeId = (url: string) => {
    const regExp = new RegExp(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/);
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
};

export const getVimeoEmbedUrl = (url: string): string | null => {
    const vimeoRegex = /vimeo\.com\/(\d+)/;
    const match = url.match(vimeoRegex);

    if (match && match[1]) {
        return `https://player.vimeo.com/video/${match[1]}`;
    }

    return null;
};

export const getGoogleDriveEmbedUrl = (url: string): string | null => {
    // Regex for Drive file IDs
    const driveRegex = /(?:drive\.google\.com\/(?:file\/d\/|open\?id=)|docs\.google\.com\/file\/d\/)([-\w]+)/;
    const match = url.match(driveRegex);

    if (match && match[1]) {
        return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
    return null;
};

export const isEmbeddableUrl = (url: string): boolean => {
    return getYouTubeEmbedUrl(url) !== null || getVimeoEmbedUrl(url) !== null || getGoogleDriveEmbedUrl(url) !== null;
};

export const getEmbedUrl = (url: string): string | null => {
    if (!url) return null;
    return getYouTubeEmbedUrl(url) || getVimeoEmbedUrl(url) || getGoogleDriveEmbedUrl(url);
};