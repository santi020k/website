export declare const packArchive: (directory: string) => Promise<{ archive: Buffer; files: number }>
export declare const readArchive: (archive: Buffer) => { path: string; contents: Buffer }[]
export declare const unpackArchive: (archive: Buffer, destination: string) => number
export declare const archiveDigest: (archive: Buffer) => string
export declare const frozenArchiveDirectory: string
export declare const frozenArchivePath: (id: string) => string
