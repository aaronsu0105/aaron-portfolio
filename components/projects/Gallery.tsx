import Image from "next/image";
import type { Gallery as GalleryData, Project } from "@/content/projects";

/** Screens of the real app, big and sharp, on the project's own colour unless they bring their own background. */
export function Gallery({ project, gallery }: { project: Project; gallery: GalleryData }) {
  const look = "h-auto w-full";
  const tint = project.art.whole ? undefined : project.art.tint;
  if (gallery.kind === "phones")
    return (
      <ul
        // On a phone this row scrolls sideways, so the keyboard needs a way in.
        tabIndex={0}
        aria-label={`${project.name} screens`}
        className="-mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto rounded-[24px] p-5 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:p-8 md:gap-10 md:p-12"
        style={{ background: tint }}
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
          className={`-mx-3 sm:mx-0 ${tint ? "rounded-[24px] p-3 sm:p-6 md:p-10 md:pb-6" : ""}`}
          style={{ background: tint }}
        >
          <Image
            src={shot.src}
            width={shot.width}
            height={shot.height}
            alt={shot.alt}
            quality={90}
            sizes="(max-width: 1080px) 94vw, 980px"
            className={`${look} rounded-[14px] md:rounded-[18px] ${tint ? "shadow-art" : ""} ${shot.phone ? "max-sm:hidden" : ""}`}
          />
          {shot.phone && (
            <Image
              src={shot.phone.src}
              width={shot.phone.width}
              height={shot.phone.height}
              alt={shot.phone.alt}
              quality={90}
              sizes={tint ? "88vw" : "96vw"}
              className={`${look} rounded-[16px] sm:hidden ${tint ? "shadow-art" : ""}`}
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
