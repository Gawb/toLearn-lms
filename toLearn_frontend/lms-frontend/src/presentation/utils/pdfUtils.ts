// Converts Google Drive share links to embeddable format
export function getGoogleDriveEmbedUrl(url: string): string | null {
    // Pattern: https://drive.google.com/file/d/FILE_ID/view?usp=sharing
    const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);

    if (driveMatch && driveMatch[1]) {
        const fileId = driveMatch[1];
        return `https://drive.google.com/file/d/${fileId}/preview`;
    }

    return null;
}

// Gets the appropriate PDF viewer URL
export function getPdfViewerUrl(url: string): string {
    // Check if it's a Google Drive link
    const driveEmbedUrl = getGoogleDriveEmbedUrl(url);
    if (driveEmbedUrl) {
        return driveEmbedUrl;
    }

    // For other URLs, use Google Docs Viewer
    return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;
}
