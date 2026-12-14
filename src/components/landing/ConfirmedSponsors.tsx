import Image from "next/image";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

export async function ConfirmedSponsors() {
  await connection();

  let sponsors: {
    id: string;
    name: string;
    logoUrl: string;
    websiteUrl: string | null;
  }[] = [];

  try {
    sponsors = await prisma.sponsor.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        name: true,
        logoUrl: true,
        websiteUrl: true,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error desconocido de BD";
    console.warn("Patrocinantes no disponibles temporalmente:", message);
    return null;
  }

  if (sponsors.length === 0) {
    return null;
  }

  return (
    <div className="mt-14 rounded-[26px] bg-[#F5F5F7] p-6 sm:p-8">
      <p className="text-center text-xs font-bold uppercase tracking-widest text-[#14235C]/60">
        Patrocinantes confirmados
      </p>
      <div className="mt-6 grid grid-cols-2 items-center justify-items-center gap-6 sm:grid-cols-3 md:grid-cols-4">
        {sponsors.map((sponsor) => {
          const content = (
            <div className="flex h-20 w-full items-center justify-center rounded-[20px] bg-white p-3 shadow-sm">
              <Image
                src={sponsor.logoUrl}
                alt={sponsor.name}
                width={140}
                height={60}
                unoptimized
                className="max-h-14 w-auto object-contain"
              />
            </div>
          );

          return sponsor.websiteUrl ? (
            <a
              key={sponsor.id}
              href={sponsor.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full transition-transform hover:scale-[1.02]"
            >
              {content}
            </a>
          ) : (
            <div key={sponsor.id} className="w-full">
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
