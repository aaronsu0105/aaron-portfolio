import Image from "next/image";
import type { Gallery as GalleryData, Project } from "@/content/projects";

/** Screens of the real app, big and sharp, on the project's own colour. */
export function Gallery({ project, gallery }: { project: Project; gallery: GalleryData }) {
  const look = "h-auto w-full";
  if (gallery.kind === "phones")
    return (
      <ul
        // On a phone this row scrolls sideways, so the keyboard needs a way in.
        tabIndex={0}
        aria-label={`${project.name} screens`}
        className="-mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto rounded-[24px] p-5 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:p-8 md:gap-10 md:p-12"
        style={{ background: project.art.tint }}
      >
        {gallery.shots.map((shot) => (
          <li key={shot.src} className="w-[76%] shrink-0 snap-center sm:w-auto">
            <figure className="flex flex-col gap-4">
              <Image
                src={shot.src}
                width={shot.width}
                height={shot.height}
                alt={shot.alt}
                quality={90}
                sizes="(max-width: 639px) 72vw, 270px"
                className={`${look} rounded-[24px] shadow-art md:rounded-[30px]`}
              />
              <figcaption className="text-center text-[15px] leading-snug text-balance text-ink">
                {shot.caption}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    );
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {gallery.shots.map((shot) => (
        <figure
          key={shot.src}
          className="-mx-3 rounded-[24px] p-3 sm:mx-0 sm:p-6 md:p-10 md:pb-6"
          style={{ background: project.art.tint }}
        >
          <Image
            src={shot.src}
            width={shot.width}
            height={shot.height}
            alt={shot.alt}
            quality={90}
            sizes="(max-width: 1080px) 92vw, 900px"
            className={`${look} rounded-[14px] shadow-art md:rounded-[18px] ${shot.phone ? "max-sm:hidden" : ""}`}
          />
          {shot.phone && (
            <Image
              src={shot.phone.src}
              width={shot.phone.width}
              height={shot.phone.height}
              alt={shot.phone.alt}
              quality={90}
              sizes="88vw"
              className={`${look} rounded-[16px] shadow-art sm:hidden`}
            />
          )}
          {shot.caption && (
            <figcaption className="px-2 pb-1 pt-4 text-[15px] leading-snug text-ink md:pt-5 md:text-center">
              {shot.caption}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}
