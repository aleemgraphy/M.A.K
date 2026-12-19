import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { storeProductImage } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const fileEntry = formData.get("file");
    if (!(fileEntry instanceof File)) {
      return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
    }
    const result = await storeProductImage(fileEntry);
    return NextResponse.json({ url: result.url });
  } catch (error) {
    console.error("Product image upload failed", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "We could not upload that image. Please try again.",
      },
      { status: 400 },
    );
  }
}
