import { useState } from "react";
import type { MediaModel } from "../../../../../common/models/MediaModel";
import NextArrow from "../../../../common/components/react/icons/NextArrow";
import PreviousArrow from "../../../../common/components/react/icons/PreviusArrow";
import "./project-gallery.css";

interface Props {
    images: Pick<MediaModel, "url" | "alternativeText">[];
    title: string;
    label: string;
    previous: string;
    next: string;
}

export default function ProjectGallery({ images, title, label, previous, next }: Props) {
    const [current, setCurrent] = useState(0);
    const image = images[current];

    function advance(step: number): void {
        setCurrent(index => (index + step + images.length) % images.length);
    }

    return (
        <section className="carousel-tablist project-gallery" aria-label={label} onKeyDown={event => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                advance(event.key === "ArrowLeft" ? -1 : 1);
            }
        }}>
            <img src={image.url} alt={image.alternativeText ?? title} />
            <div className="carousel-arrows-controls">
                <button type="button" aria-label={previous} onClick={() => advance(-1)}><PreviousArrow /></button>
                <button type="button" aria-label={next} onClick={() => advance(1)}><NextArrow /></button>
            </div>
            <div className="carousel-item-selector">
                {images.map((slide, index) => (
                    <button
                        key={`${slide.url}-${index}`}
                        type="button"
                        aria-label={`${label} ${index + 1}`}
                        aria-current={index === current ? "true" : undefined}
                        className={index === current ? "active" : undefined}
                        onClick={() => setCurrent(index)}
                    />
                ))}
            </div>
        </section>
    );
}
