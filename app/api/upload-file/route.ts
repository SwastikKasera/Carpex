import B2 from 'backblaze-b2';
import { NextResponse } from 'next/server';

// Initialize Backblaze B2 client
const b2 = new B2({
  applicationKeyId: process.env.B2_MASTER_KEYID!,
  applicationKey: process.env.B2_APPLICATION_KEY!
});

export async function POST(req:any) {
  try {
    // Get the file from the form data
    const formData = await req.formData();
    const file = formData.get('file');
    const orgId = formData.get('orgId');
    const designNo = formData.get('designNo');

    // Validate that a file is uploaded
    if (!file) {
      return NextResponse.json({
        success: false,
        msg: "No file uploaded"
      }, { status: 400 });
    }

    // Authenticate with Backblaze B2
    await b2.authorize();
    const { data } = await b2.getUploadUrl({
        bucketId: process.env.B2_BUCKET_ID!
      });
      const buffer = await file.arrayBuffer();

      console.log(data.uploadUrl, data.bucketId, data.authorizationToken)
    //   Upload the file to Backblaze B2
      const response = await b2.uploadFile({
        uploadUrl: data.uploadUrl,
        uploadAuthToken: data.authorizationToken,
        fileName: `${orgId}/${designNo}/${file.name}`,
        data: Buffer.from(buffer),
      });
      
      // Return success response with the uploaded file URL
    //   const fileUrl = `${process.env.B2_BUCKET_URL}/${response.fileName}`;
      return NextResponse.json({
        success: true,
        msg: "File uploaded successfully",
        data: response.data
      });

  } catch (error:any) {
    console.error("Error:", error);
    return NextResponse.json({
      success: false,
      msg: "Failed to upload file",
      error: error.message
    }, { status: 500 });
  }
}

// export async function GET(){
//   await b2.authorize();
//   const { data } = await b2.listFileNames({
//     bucketId: process.env.B2_BUCKET_ID!,
//     startFileName: '123orid/'
//   })

//   return NextResponse.json({data})
// }