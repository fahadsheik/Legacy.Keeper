/**
 * Example usage of ResponsiveMediaContainer, ResponsiveVideo, and ResponsiveIframe components
 * 
 * This file demonstrates various use cases for responsive media components
 * including video embeds, iframe embeds, and custom aspect ratios.
 */

import React from "react";
import {
  ResponsiveMediaContainer,
  ResponsiveVideo,
  ResponsiveIframe,
  ASPECT_RATIOS,
} from "./responsive-image-media";
import { Card, CardContent, CardHeader, CardTitle } from "./card";

export function ResponsiveMediaExamples() {
  return (
    <div className="space-y-8 p-8">
      {/* YouTube Embed */}
      <Card>
        <CardHeader>
          <CardTitle>YouTube Video Embed (16:9)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveIframe
            src="https://www.youtube.com/embed/dQw4w9WgXcQ"
            title="YouTube video player"
            aspectRatio={ASPECT_RATIOS.WIDESCREEN}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </CardContent>
      </Card>

      {/* Vimeo Embed */}
      <Card>
        <CardHeader>
          <CardTitle>Vimeo Video Embed</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveIframe
            src="https://player.vimeo.com/video/123456789"
            title="Vimeo video player"
            aspectRatio="16/9"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        </CardContent>
      </Card>

      {/* Native Video with Multiple Sources */}
      <Card>
        <CardHeader>
          <CardTitle>Native HTML5 Video with Multiple Sources</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveVideo
            aspectRatio="16/9"
            poster="/video-poster.jpg"
            sources={[
              { src: "/videos/demo.mp4", type: "video/mp4" },
              { src: "/videos/demo.webm", type: "video/webm" },
              { src: "/videos/demo.ogv", type: "video/ogg" },
            ]}
            controls
            preload="metadata"
          />
        </CardContent>
      </Card>

      {/* Square Video */}
      <Card>
        <CardHeader>
          <CardTitle>Square Video (1:1) - Social Media Style</CardTitle>
        </CardHeader>
        <CardContent className="max-w-md mx-auto">
          <ResponsiveVideo
            src="/videos/square-video.mp4"
            aspectRatio={ASPECT_RATIOS.SQUARE}
            poster="/square-poster.jpg"
            controls
            loop
            muted
          />
        </CardContent>
      </Card>

      {/* Ultrawide Video */}
      <Card>
        <CardHeader>
          <CardTitle>Ultrawide Video (21:9)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveVideo
            src="/videos/ultrawide.mp4"
            aspectRatio={ASPECT_RATIOS.ULTRAWIDE}
            poster="/ultrawide-poster.jpg"
            controls
          />
        </CardContent>
      </Card>

      {/* Google Maps Embed */}
      <Card>
        <CardHeader>
          <CardTitle>Google Maps Embed</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveIframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.1841!2d-73.9857!3d40.7484!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDDCsDQ0JzU0LjIiTiA3M8KwNTknMDguNSJX!5e0!3m2!1sen!2sus!4v1234567890"
            title="Google Maps"
            aspectRatio="4/3"
            loading="lazy"
          />
        </CardContent>
      </Card>

      {/* Custom Media Container with iframe */}
      <Card>
        <CardHeader>
          <CardTitle>Custom Media Container</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveMediaContainer aspectRatio="16/9">
            <iframe
              src="https://www.youtube.com/embed/dQw4w9WgXcQ"
              title="Custom container example"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </ResponsiveMediaContainer>
        </CardContent>
      </Card>

      {/* Video Grid */}
      <Card>
        <CardHeader>
          <CardTitle>Video Grid (Multiple Videos)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ResponsiveVideo
              src="/videos/video1.mp4"
              aspectRatio="16/9"
              poster="/posters/video1.jpg"
              controls
            />
            <ResponsiveVideo
              src="/videos/video2.mp4"
              aspectRatio="16/9"
              poster="/posters/video2.jpg"
              controls
            />
            <ResponsiveVideo
              src="/videos/video3.mp4"
              aspectRatio="16/9"
              poster="/posters/video3.jpg"
              controls
            />
            <ResponsiveVideo
              src="/videos/video4.mp4"
              aspectRatio="16/9"
              poster="/posters/video4.jpg"
              controls
            />
          </div>
        </CardContent>
      </Card>

      {/* Background Video (Autoplay, Muted, Loop) */}
      <Card>
        <CardHeader>
          <CardTitle>Background Video (Autoplay, Muted, Loop)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <ResponsiveVideo
              src="/videos/background.mp4"
              aspectRatio="16/9"
              autoPlay
              muted
              loop
              playsInline
              className="brightness-75"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white">
                <h2 className="text-4xl font-bold mb-4">Welcome</h2>
                <p className="text-xl">Experience our platform</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Portrait Video */}
      <Card>
        <CardHeader>
          <CardTitle>Portrait Video (3:4) - Mobile Story Style</CardTitle>
        </CardHeader>
        <CardContent className="max-w-sm mx-auto">
          <ResponsiveVideo
            src="/videos/portrait.mp4"
            aspectRatio={ASPECT_RATIOS.PORTRAIT}
            poster="/portrait-poster.jpg"
            controls
          />
        </CardContent>
      </Card>

      {/* Cinema Aspect Ratio */}
      <Card>
        <CardHeader>
          <CardTitle>Cinema Aspect Ratio (2.39:1)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveVideo
            src="/videos/cinema.mp4"
            aspectRatio={ASPECT_RATIOS.CINEMA}
            poster="/cinema-poster.jpg"
            controls
          />
        </CardContent>
      </Card>

      {/* Embedded Presentation */}
      <Card>
        <CardHeader>
          <CardTitle>Embedded Presentation (Google Slides)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveIframe
            src="https://docs.google.com/presentation/d/e/2PACX-1vQ.../embed?start=false&loop=false&delayms=3000"
            title="Presentation"
            aspectRatio="16/9"
            allowFullScreen
          />
        </CardContent>
      </Card>

      {/* Embedded Form */}
      <Card>
        <CardHeader>
          <CardTitle>Embedded Form (Google Forms)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveIframe
            src="https://docs.google.com/forms/d/e/1FAIpQLSc.../viewform?embedded=true"
            title="Contact form"
            aspectRatio="4/3"
          />
        </CardContent>
      </Card>

      {/* CodePen Embed */}
      <Card>
        <CardHeader>
          <CardTitle>CodePen Embed</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveIframe
            src="https://codepen.io/username/embed/abcdef?default-tab=result"
            title="CodePen example"
            aspectRatio="16/9"
            loading="lazy"
          />
        </CardContent>
      </Card>

      {/* Spotify Embed */}
      <Card>
        <CardHeader>
          <CardTitle>Spotify Playlist Embed</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveMediaContainer aspectRatio="1/1">
            <iframe
              src="https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M"
              title="Spotify playlist"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            />
          </ResponsiveMediaContainer>
        </CardContent>
      </Card>

      {/* Twitter Embed */}
      <Card>
        <CardHeader>
          <CardTitle>Twitter Timeline Embed</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveMediaContainer aspectRatio="3/4">
            <iframe
              src="https://platform.twitter.com/widgets/timeline.html?screen_name=username"
              title="Twitter timeline"
            />
          </ResponsiveMediaContainer>
        </CardContent>
      </Card>

      {/* Multiple Aspect Ratios Demo */}
      <Card>
        <CardHeader>
          <CardTitle>All Aspect Ratio Presets</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium mb-2">Square (1:1)</h4>
              <div className="max-w-sm">
                <ResponsiveVideo
                  src="/videos/demo.mp4"
                  aspectRatio={ASPECT_RATIOS.SQUARE}
                  controls
                  muted
                />
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-2">Portrait (3:4)</h4>
              <div className="max-w-sm">
                <ResponsiveVideo
                  src="/videos/demo.mp4"
                  aspectRatio={ASPECT_RATIOS.PORTRAIT}
                  controls
                  muted
                />
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-2">Landscape (4:3)</h4>
              <ResponsiveVideo
                src="/videos/demo.mp4"
                aspectRatio={ASPECT_RATIOS.LANDSCAPE}
                controls
                muted
              />
            </div>

            <div>
              <h4 className="text-sm font-medium mb-2">Widescreen (16:9)</h4>
              <ResponsiveVideo
                src="/videos/demo.mp4"
                aspectRatio={ASPECT_RATIOS.WIDESCREEN}
                controls
                muted
              />
            </div>

            <div>
              <h4 className="text-sm font-medium mb-2">Ultrawide (21:9)</h4>
              <ResponsiveVideo
                src="/videos/demo.mp4"
                aspectRatio={ASPECT_RATIOS.ULTRAWIDE}
                controls
                muted
              />
            </div>

            <div>
              <h4 className="text-sm font-medium mb-2">Cinema (2.39:1)</h4>
              <ResponsiveVideo
                src="/videos/demo.mp4"
                aspectRatio={ASPECT_RATIOS.CINEMA}
                controls
                muted
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ResponsiveMediaExamples;
