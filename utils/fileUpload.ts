import B2 from 'backblaze-b2';
import UpdateStorage from './updateStorage';

export default async function fileUpload(file: File, fileName: string, orgId:string, fizeSizeInByte:number | string) {
    const {success, error} = await UpdateStorage(orgId, Number(fizeSizeInByte))
    if(error){
        return error
    }
    const b2 = new B2({
        applicationKeyId: process.env.B2_MASTER_KEYID!,
        applicationKey: process.env.B2_APPLICATION_KEY!
    });
    await b2.authorize();

    const { data } = await b2.getUploadUrl({
        bucketId: process.env.B2_BUCKET_ID!
    });
    const buffer = await file.arrayBuffer();
    const response = await b2.uploadFile({
        uploadUrl: data.uploadUrl,
        uploadAuthToken: data.authorizationToken,
        fileName: fileName,
        data: Buffer.from(buffer),
    });
    
    return response.data;
}

export async function bufferFileUpload(file: Buffer, fileName: string, orgId:string, fileSizeInByte:number | string) {
    const {success, error} = await UpdateStorage(orgId, Number(fileSizeInByte))
    if(error){
        return error
    }
    const b2 = new B2({
        applicationKeyId: process.env.B2_MASTER_KEYID!,
        applicationKey: process.env.B2_APPLICATION_KEY!
    });
    await b2.authorize();

    const { data } = await b2.getUploadUrl({
        bucketId: process.env.B2_BUCKET_ID!
    });

    const response = await b2.uploadFile({
        uploadUrl: data.uploadUrl,
        uploadAuthToken: data.authorizationToken,
        fileName: fileName,
        data: file,
    });
    console.log("fileUp", response.data)
    await UpdateStorage(orgId, response.data.contentLength)
    return response.data;
}