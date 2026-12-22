import { NextRequest, NextResponse } from 'next/server';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { saveUploadedBuffer } from '@/lib/media-storage';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const fileEntry = formData.get('file');
    const file = fileEntry instanceof File ? fileEntry : null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif', 'image/heic', 'image/heif',
      'video/mp4', 'video/webm', 'video/ogg', 'video/quicktime',
    ];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only images and videos are allowed.' },
        { status: 400 },
      );
    }

    const isVideo = file.type.startsWith('video/');
    const maxBytes = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: `File too large. Max is ${isVideo ? '50MB' : '10MB'}.` },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const hasCloud = Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
    );

    if (hasCloud) {
      const cloudRes: any = await uploadToCloudinary(buffer, file.name, 'siwa-oasis/belahdood/unit-submissions');
      return NextResponse.json({
        ok: true,
        url: cloudRes?.secure_url || cloudRes?.url,
        mediaType: isVideo ? 'video' : 'image',
        name: file.name,
      });
    }

    const filename = `${Date.now()}-${file.name.replace(/\s+/g, '-').toLowerCase()}`;
    const saved = saveUploadedBuffer(buffer, filename, 'belahdood-units');

    return NextResponse.json({
      ok: true,
      url: saved.url,
      mediaType: isVideo ? 'video' : 'image',
      name: file.name,
    });
  } catch (err: any) {
    console.error('[POST /api/farmawi/upload]', err);
    return NextResponse.json({ error: err?.message || 'Upload failed' }, { status: 500 });
  }
}
