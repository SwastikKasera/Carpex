import axios from 'axios';
import { v2 as cloudinary, UploadApiOptions, UploadApiResponse } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// interface CloudinaryUploadResponse {
//   secure_url: string;
//   public_id: string;
//   resource_type: string;
//   format: string;
//   bytes: number;
// }

export async function uploadFileToCloudinary(file: File | string, filePath: string): Promise<string> {
  try {
    // Create FormData to send the file and upload details
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'basicpreset'); // Replace with your upload preset
    formData.append('public_id', filePath);

    // Use Cloudinary's API dynamically for your account
    const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`;

    // Send the request to Cloudinary
    const response = await axios.post(cloudinaryUrl, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    // Return the secure URL of the uploaded file
    return response.data.secure_url;
  } catch (error) {
    console.error('Error uploading file to Cloudinary:', error);
    throw new Error('==File upload failed. Please try again.');
  }
}

export const uploadBufferToCloudinary = async (
  buffer: Buffer,
  fileName: string,
  folder?: string
): Promise<UploadApiResponse> => {
  try {
    // Convert buffer to base64
    const base64String = buffer.toString('base64');
    
    // Create the data URI
    const fileType = fileName.split('.').pop() || 'pdf';
    const dataUri = `data:application/${fileType};base64,${base64String}`;

    // Upload to Cloudinary
    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const uploadOptions: UploadApiOptions = {
        resource_type: 'raw' as const,  // Explicitly type as 'raw'
        public_id: fileName.split('.')[0], // Remove extension from public_id
        folder: folder || 'uploads',
        format: fileType,
        use_filename: true,
        unique_filename: true
      };

      cloudinary.uploader.upload(dataUri, uploadOptions, (error, result) => {
        if (error) reject(error);
        else resolve(result as UploadApiResponse);
      });
    });
    console.log("==result", result);
    
    return result;
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error);
    throw new Error('Failed to upload file to Cloudinary');
  }
};