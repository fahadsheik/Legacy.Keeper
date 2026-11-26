/**
 * Responsive Typography Examples
 * 
 * This file demonstrates usage of responsive typography components.
 * Use these examples as reference for implementing responsive text in your components.
 */

import React from 'react';
import { ResponsiveText, ResponsiveHeading } from './responsive-typography';
import { Card, CardHeader, CardContent } from './card';

export function TypographyExamples() {
  return (
    <div className="space-y-8 p-4 md:p-6 lg:p-8">
      {/* Heading Examples */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Responsive Headings</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <ResponsiveHeading level={1}>
              H1: Main Page Title
            </ResponsiveHeading>
            <p className="text-xs text-muted-foreground mt-1">
              text-2xl → md:text-4xl → lg:text-5xl
            </p>
          </div>

          <div>
            <ResponsiveHeading level={2}>
              H2: Section Heading
            </ResponsiveHeading>
            <p className="text-xs text-muted-foreground mt-1">
              text-xl → md:text-3xl → lg:text-4xl
            </p>
          </div>

          <div>
            <ResponsiveHeading level={3}>
              H3: Subsection Heading
            </ResponsiveHeading>
            <p className="text-xs text-muted-foreground mt-1">
              text-lg → md:text-2xl → lg:text-3xl
            </p>
          </div>

          <div>
            <ResponsiveHeading level={4}>
              H4: Minor Heading
            </ResponsiveHeading>
            <p className="text-xs text-muted-foreground mt-1">
              text-base → md:text-xl → lg:text-2xl
            </p>
          </div>

          <div>
            <ResponsiveHeading level={5}>
              H5: Small Heading
            </ResponsiveHeading>
            <p className="text-xs text-muted-foreground mt-1">
              text-sm → md:text-lg → lg:text-xl
            </p>
          </div>

          <div>
            <ResponsiveHeading level={6}>
              H6: Smallest Heading
            </ResponsiveHeading>
            <p className="text-xs text-muted-foreground mt-1">
              text-sm → md:text-base → lg:text-lg
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Text Examples */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Responsive Text</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <ResponsiveText size="xs">
              Extra small text: This is useful for captions, footnotes, or very secondary information.
            </ResponsiveText>
            <p className="text-xs text-muted-foreground mt-1">
              text-xs → sm:text-sm
            </p>
          </div>

          <div>
            <ResponsiveText size="sm">
              Small text: This is useful for secondary content, labels, or supporting information.
            </ResponsiveText>
            <p className="text-xs text-muted-foreground mt-1">
              text-sm → md:text-base
            </p>
          </div>

          <div>
            <ResponsiveText size="base">
              Base text (default): This is the standard body text size for most content. It provides good readability across all devices.
            </ResponsiveText>
            <p className="text-xs text-muted-foreground mt-1">
              text-sm → md:text-base
            </p>
          </div>

          <div>
            <ResponsiveText size="lg">
              Large text: This is useful for emphasis, introductory paragraphs, or important information.
            </ResponsiveText>
            <p className="text-xs text-muted-foreground mt-1">
              text-base → md:text-lg
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Real-world Example: Article */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Real-world Example: Article</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <ResponsiveHeading level={1}>
            Understanding Responsive Typography
          </ResponsiveHeading>

          <ResponsiveText size="lg">
            Responsive typography is essential for creating accessible and readable content across all devices. This article explores best practices.
          </ResponsiveText>

          <ResponsiveHeading level={2}>
            Why Responsive Typography Matters
          </ResponsiveHeading>

          <ResponsiveText>
            Typography that adapts to screen size ensures optimal readability. On mobile devices, smaller text prevents overwhelming the limited screen space, while on desktop, larger text takes advantage of the available real estate.
          </ResponsiveText>

          <ResponsiveHeading level={3}>
            Mobile-First Approach
          </ResponsiveHeading>

          <ResponsiveText>
            Starting with mobile sizes and progressively enhancing for larger screens ensures a solid foundation. This approach prioritizes the most constrained environment first.
          </ResponsiveText>

          <ResponsiveText size="sm">
            Note: All examples on this page demonstrate responsive scaling. Resize your browser to see the typography adapt.
          </ResponsiveText>
        </CardContent>
      </Card>

      {/* Real-world Example: Dashboard Card */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Real-world Example: Dashboard Card</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <ResponsiveHeading level={2}>
            Monthly Revenue
          </ResponsiveHeading>

          <div className="flex items-baseline gap-2">
            <ResponsiveHeading level={1}>
              $24,500
            </ResponsiveHeading>
            <ResponsiveText size="sm" className="text-green-600">
              +12.5%
            </ResponsiveText>
          </div>

          <ResponsiveText>
            Revenue increased by 12.5% compared to last month. This growth is driven by new customer acquisitions and improved retention rates.
          </ResponsiveText>

          <ResponsiveText size="sm" className="text-muted-foreground">
            Last updated: 2 hours ago
          </ResponsiveText>
        </CardContent>
      </Card>

      {/* Real-world Example: Form */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Real-world Example: Form</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <ResponsiveHeading level={2}>
            Contact Information
          </ResponsiveHeading>

          <ResponsiveText>
            Please provide your contact details so we can reach you.
          </ResponsiveText>

          <div className="space-y-2">
            <ResponsiveText as="label" size="sm" className="font-medium">
              Full Name
            </ResponsiveText>
            <input
              type="text"
              className="w-full px-3 py-2 border rounded-md"
              placeholder="John Doe"
            />
          </div>

          <div className="space-y-2">
            <ResponsiveText as="label" size="sm" className="font-medium">
              Email Address
            </ResponsiveText>
            <input
              type="email"
              className="w-full px-3 py-2 border rounded-md"
              placeholder="john@example.com"
            />
          </div>

          <ResponsiveText size="xs" className="text-muted-foreground">
            We'll never share your information with third parties.
          </ResponsiveText>
        </CardContent>
      </Card>
    </div>
  );
}

export default TypographyExamples;
