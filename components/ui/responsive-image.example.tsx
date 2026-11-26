/**
 * Example usage of ResponsiveImage and ResponsiveAvatar components
 * 
 * This file demonstrates various use cases for responsive image components
 * including aspect ratio preservation, lazy loading, error handling, and
 * responsive avatar sizing.
 */

import React from "react";
import { ResponsiveImage, ResponsiveAvatar } from "./responsive-image-media";
import { UserIcon, ImageIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./card";

export function ResponsiveImageExamples() {
  return (
    <div className="space-y-8 p-8">
      {/* Hero Image Example */}
      <Card>
        <CardHeader>
          <CardTitle>Hero Image with 16:9 Aspect Ratio</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveImage
            src="/hero-image.jpg"
            alt="Hero section image"
            aspectRatio="16/9"
            lazy={false} // Above the fold, don't lazy load
            priority // Next.js priority loading
            className="rounded-lg"
          />
        </CardContent>
      </Card>

      {/* Product Images Grid */}
      <Card>
        <CardHeader>
          <CardTitle>Product Images Grid (Square Aspect Ratio)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <ResponsiveImage
                key={i}
                src={`/products/product-${i}.jpg`}
                alt={`Product ${i}`}
                aspectRatio="1/1"
                lazy={true}
                fallback="/placeholder-product.jpg"
                className="rounded-lg"
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Image with Custom Fallback */}
      <Card>
        <CardHeader>
          <CardTitle>Image with Custom Fallback Element</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveImage
            src="/may-not-exist.jpg"
            alt="Image that may fail to load"
            aspectRatio="4/3"
            fallback={
              <div className="flex flex-col items-center justify-center h-full bg-muted text-muted-foreground">
                <ImageIcon className="h-12 w-12 mb-2" />
                <p className="text-sm">Image not available</p>
              </div>
            }
            onError={(e) => {
              console.error("Image failed to load:", e);
              // Could send to error tracking service here
            }}
          />
        </CardContent>
      </Card>

      {/* Banner Image (Ultrawide) */}
      <Card>
        <CardHeader>
          <CardTitle>Banner Image (21:9 Ultrawide)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveImage
            src="/banner.jpg"
            alt="Promotional banner"
            aspectRatio="21/9"
            lazy={true}
            className="rounded-lg"
          />
        </CardContent>
      </Card>

      {/* Avatar Examples */}
      <Card>
        <CardHeader>
          <CardTitle>Responsive Avatar Sizes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Small Avatar */}
            <div className="flex items-center gap-3">
              <ResponsiveAvatar
                src="/avatars/user1.jpg"
                alt="Small avatar"
                size="sm"
                fallback={<UserIcon className="h-4 w-4 text-muted-foreground" />}
              />
              <span className="text-sm">Small (32px mobile, 36px desktop)</span>
            </div>

            {/* Medium Avatar (Default) */}
            <div className="flex items-center gap-3">
              <ResponsiveAvatar
                src="/avatars/user2.jpg"
                alt="Medium avatar"
                size="md"
                fallback={<UserIcon className="h-5 w-5 text-muted-foreground" />}
              />
              <span className="text-sm">Medium (40px mobile, 48px desktop)</span>
            </div>

            {/* Large Avatar */}
            <div className="flex items-center gap-3">
              <ResponsiveAvatar
                src="/avatars/user3.jpg"
                alt="Large avatar"
                size="lg"
                fallback={<UserIcon className="h-6 w-6 text-muted-foreground" />}
              />
              <span className="text-sm">Large (48px mobile, 64px desktop)</span>
            </div>

            {/* Extra Large Avatar */}
            <div className="flex items-center gap-3">
              <ResponsiveAvatar
                src="/avatars/user4.jpg"
                alt="Extra large avatar"
                size="xl"
                fallback={<UserIcon className="h-8 w-8 text-muted-foreground" />}
              />
              <span className="text-sm">Extra Large (64px mobile, 80px desktop)</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Avatar without src (Fallback Only) */}
      <Card>
        <CardHeader>
          <CardTitle>Avatar with Fallback Only (No Image)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <ResponsiveAvatar
              alt="Guest user"
              size="md"
              fallback={
                <div className="flex items-center justify-center h-full w-full bg-primary text-primary-foreground font-semibold">
                  GU
                </div>
              }
            />
            <span className="text-sm">Guest User (Initials Fallback)</span>
          </div>
        </CardContent>
      </Card>

      {/* User Profile Card Example */}
      <Card>
        <CardHeader>
          <CardTitle>User Profile Card</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-4">
            <ResponsiveAvatar
              src="/avatars/profile.jpg"
              alt="John Doe"
              size="lg"
              fallback={
                <div className="flex items-center justify-center h-full w-full bg-blue-500 text-white font-semibold text-lg">
                  JD
                </div>
              }
            />
            <div className="flex-1">
              <h3 className="font-semibold text-lg">John Doe</h3>
              <p className="text-sm text-muted-foreground">john.doe@example.com</p>
              <p className="text-sm mt-2">
                Software engineer with a passion for building responsive and accessible web applications.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gallery with Mixed Aspect Ratios */}
      <Card>
        <CardHeader>
          <CardTitle>Gallery with Mixed Aspect Ratios</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ResponsiveImage
              src="/gallery/landscape.jpg"
              alt="Landscape photo"
              aspectRatio="16/9"
              lazy={true}
              className="rounded-lg"
            />
            <ResponsiveImage
              src="/gallery/portrait.jpg"
              alt="Portrait photo"
              aspectRatio="3/4"
              lazy={true}
              className="rounded-lg"
            />
            <ResponsiveImage
              src="/gallery/square.jpg"
              alt="Square photo"
              aspectRatio="1/1"
              lazy={true}
              className="rounded-lg"
            />
            <ResponsiveImage
              src="/gallery/wide.jpg"
              alt="Wide photo"
              aspectRatio="21/9"
              lazy={true}
              className="rounded-lg"
            />
          </div>
        </CardContent>
      </Card>

      {/* Team Members Grid */}
      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {["Alice", "Bob", "Charlie", "Diana", "Eve", "Frank"].map((name, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <ResponsiveAvatar
                  src={`/team/${name.toLowerCase()}.jpg`}
                  alt={name}
                  size="lg"
                  fallback={
                    <div className="flex items-center justify-center h-full w-full bg-gradient-to-br from-blue-500 to-purple-500 text-white font-semibold">
                      {name[0]}
                    </div>
                  }
                />
                <span className="text-sm font-medium">{name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ResponsiveImageExamples;
