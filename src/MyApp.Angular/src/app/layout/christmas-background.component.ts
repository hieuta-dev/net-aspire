import { Component } from '@angular/core';

const random = (min: number, max: number) => min + Math.random() * (max - min);

/** Decorative only: sits behind the page, ignores the pointer and is hidden in print. */
@Component({
  selector: 'app-christmas-background',
  host: { class: 'no-print', 'aria-hidden': 'true' },
  templateUrl: './christmas-background.component.html',
  styleUrl: './christmas-background.component.css',
})
export class ChristmasBackgroundComponent {
  // Enough 160px swags for a 4K-wide window; the SVG clips the rest.
  protected readonly swags = Array.from({ length: 24 }, (_, i) => i * 160);

  protected readonly deer = [0, 46, 92];

  protected readonly trees = [
    { x: 60, y: 212, scale: 0.9 },
    { x: 150, y: 200, scale: 1.25 },
    { x: 245, y: 214, scale: 0.8 },
    { x: 470, y: 224, scale: 0.7 },
    { x: 880, y: 222, scale: 0.75 },
    { x: 1190, y: 206, scale: 1.1 },
    { x: 1290, y: 200, scale: 1.4 },
    { x: 1385, y: 206, scale: 0.95 },
  ];

  protected readonly flakes = Array.from({ length: 80 }, () => {
    // Larger flakes look closer, so they fall faster and are more opaque.
    const depth = Math.random() ** 2;
    const duration = 22 - depth * 12 + random(0, 3);
    return {
      left: random(0, 100),
      size: 3 + depth * 7,
      opacity: 0.5 + depth * 0.45,
      drift: random(-60, 60),
      rest: random(0, 100),
      duration,
      // Negative, so the sky is already full of snow on the first frame.
      delay: -random(0, duration),
    };
  });
}
