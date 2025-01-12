declare module 'stream-to-buffer' {
    import { Readable } from 'stream';
    function streamToBuffer(stream: NodeJS.ReadableStream): Promise<Buffer>;
    export = streamToBuffer;
}
