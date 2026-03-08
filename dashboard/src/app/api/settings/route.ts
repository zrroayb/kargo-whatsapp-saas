import { NextRequest, NextResponse } from "next/server";

const mockSettings = {
  companyName: "",
  logoUrl: "",
  tagline: "",
  returnPolicy: "14 gün içinde ücretsiz iade. Ürün kullanılmamış ve orijinal ambalajında olmalıdır.",
  welcomeMessage: "Merhaba! Size nasıl yardımcı olabiliriz?",
  faq: [],
};

export async function GET() {
  return NextResponse.json(mockSettings);
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  return NextResponse.json({
    ...mockSettings,
    ...(body.companyName != null && { companyName: body.companyName }),
    ...(body.logoUrl != null && { logoUrl: body.logoUrl }),
    ...(body.tagline != null && { tagline: body.tagline }),
    ...(body.returnPolicy != null && { returnPolicy: body.returnPolicy }),
    ...(body.welcomeMessage != null && { welcomeMessage: body.welcomeMessage }),
    ...(body.faq != null && { faq: body.faq }),
  });
}
