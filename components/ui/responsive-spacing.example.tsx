/**
 * Responsive Spacing Examples
 * 
 * This file demonstrates usage of responsive spacing components.
 * Use these examples as reference for implementing responsive spacing in your components.
 */

import React from 'react';
import { ResponsiveStack, ResponsiveSpacer } from './responsive-spacing';
import { Card, CardHeader, CardContent } from './card';

export function SpacingExamples() {
  return (
    <div className="space-y-8 p-4 md:p-6 lg:p-8">
      {/* Stack Examples */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Responsive Stack - Vertical</h2>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-sm font-medium mb-2">Extra Small Spacing (xs)</p>
            <ResponsiveStack spacing="xs">
              <div className="bg-blue-100 p-3 rounded">Item 1</div>
              <div className="bg-blue-100 p-3 rounded">Item 2</div>
              <div className="bg-blue-100 p-3 rounded">Item 3</div>
            </ResponsiveStack>
            <p className="text-xs text-muted-foreground mt-1">
              gap-1 → md:gap-2 → lg:gap-3
            </p>
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Small Spacing (sm)</p>
            <ResponsiveStack spacing="sm">
              <div className="bg-green-100 p-3 rounded">Item 1</div>
              <div className="bg-green-100 p-3 rounded">Item 2</div>
              <div className="bg-green-100 p-3 rounded">Item 3</div>
            </ResponsiveStack>
            <p className="text-xs text-muted-foreground mt-1">
              gap-2 → md:gap-3 → lg:gap-4
            </p>
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Medium Spacing (md) - Default</p>
            <ResponsiveStack spacing="md">
              <div className="bg-purple-100 p-3 rounded">Item 1</div>
              <div className="bg-purple-100 p-3 rounded">Item 2</div>
              <div className="bg-purple-100 p-3 rounded">Item 3</div>
            </ResponsiveStack>
            <p className="text-xs text-muted-foreground mt-1">
              gap-2 → md:gap-4 → lg:gap-6
            </p>
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Large Spacing (lg)</p>
            <ResponsiveStack spacing="lg">
              <div className="bg-orange-100 p-3 rounded">Item 1</div>
              <div className="bg-orange-100 p-3 rounded">Item 2</div>
              <div className="bg-orange-100 p-3 rounded">Item 3</div>
            </ResponsiveStack>
            <p className="text-xs text-muted-foreground mt-1">
              gap-4 → md:gap-6 → lg:gap-8
            </p>
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Extra Large Spacing (xl)</p>
            <ResponsiveStack spacing="xl">
              <div className="bg-red-100 p-3 rounded">Item 1</div>
              <div className="bg-red-100 p-3 rounded">Item 2</div>
              <div className="bg-red-100 p-3 rounded">Item 3</div>
            </ResponsiveStack>
            <p className="text-xs text-muted-foreground mt-1">
              gap-6 → md:gap-8 → lg:gap-10
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Horizontal Stack Examples */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Responsive Stack - Horizontal</h2>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-sm font-medium mb-2">Small Horizontal Spacing</p>
            <ResponsiveStack direction="horizontal" spacing="sm">
              <button className="bg-blue-500 text-white px-4 py-2 rounded">Button 1</button>
              <button className="bg-blue-500 text-white px-4 py-2 rounded">Button 2</button>
              <button className="bg-blue-500 text-white px-4 py-2 rounded">Button 3</button>
            </ResponsiveStack>
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Medium Horizontal Spacing</p>
            <ResponsiveStack direction="horizontal" spacing="md">
              <div className="bg-green-100 p-3 rounded">Card 1</div>
              <div className="bg-green-100 p-3 rounded">Card 2</div>
              <div className="bg-green-100 p-3 rounded">Card 3</div>
            </ResponsiveStack>
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Large Horizontal Spacing</p>
            <ResponsiveStack direction="horizontal" spacing="lg">
              <div className="bg-purple-100 p-4 rounded">Section 1</div>
              <div className="bg-purple-100 p-4 rounded">Section 2</div>
            </ResponsiveStack>
          </div>
        </CardContent>
      </Card>

      {/* Spacer Examples */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Responsive Spacer</h2>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm">Content before spacer</p>
            <div className="border-l-2 border-blue-500 pl-4">
              <p className="text-xs text-muted-foreground">Extra Small Spacer (xs)</p>
              <ResponsiveSpacer size="xs" />
              <div className="bg-blue-100 p-2 rounded text-xs">Content after xs spacer</div>
            </div>

            <div className="border-l-2 border-green-500 pl-4">
              <p className="text-xs text-muted-foreground">Small Spacer (sm)</p>
              <ResponsiveSpacer size="sm" />
              <div className="bg-green-100 p-2 rounded text-xs">Content after sm spacer</div>
            </div>

            <div className="border-l-2 border-purple-500 pl-4">
              <p className="text-xs text-muted-foreground">Medium Spacer (md)</p>
              <ResponsiveSpacer size="md" />
              <div className="bg-purple-100 p-2 rounded text-xs">Content after md spacer</div>
            </div>

            <div className="border-l-2 border-orange-500 pl-4">
              <p className="text-xs text-muted-foreground">Large Spacer (lg)</p>
              <ResponsiveSpacer size="lg" />
              <div className="bg-orange-100 p-2 rounded text-xs">Content after lg spacer</div>
            </div>

            <div className="border-l-2 border-red-500 pl-4">
              <p className="text-xs text-muted-foreground">Extra Large Spacer (xl)</p>
              <ResponsiveSpacer size="xl" />
              <div className="bg-red-100 p-2 rounded text-xs">Content after xl spacer</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Real-world Example: Dashboard */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Real-world Example: Dashboard Layout</h2>
        </CardHeader>
        <CardContent>
          <ResponsiveStack spacing="lg">
            <div>
              <h3 className="text-lg font-semibold mb-2">Summary Cards</h3>
              <ResponsiveStack direction="horizontal" spacing="md" className="flex-wrap">
                <div className="bg-blue-50 p-4 rounded-lg flex-1 min-w-[200px]">
                  <p className="text-sm text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold">1,234</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg flex-1 min-w-[200px]">
                  <p className="text-sm text-muted-foreground">Revenue</p>
                  <p className="text-2xl font-bold">$45,678</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg flex-1 min-w-[200px]">
                  <p className="text-sm text-muted-foreground">Active Sessions</p>
                  <p className="text-2xl font-bold">89</p>
                </div>
              </ResponsiveStack>
            </div>

            <ResponsiveSpacer size="md" />

            <div>
              <h3 className="text-lg font-semibold mb-2">Recent Activity</h3>
              <ResponsiveStack spacing="sm">
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm font-medium">User John Doe signed up</p>
                  <p className="text-xs text-muted-foreground">2 minutes ago</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm font-medium">New order #1234 received</p>
                  <p className="text-xs text-muted-foreground">15 minutes ago</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm font-medium">Payment processed successfully</p>
                  <p className="text-xs text-muted-foreground">1 hour ago</p>
                </div>
              </ResponsiveStack>
            </div>
          </ResponsiveStack>
        </CardContent>
      </Card>

      {/* Real-world Example: Form */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Real-world Example: Form Layout</h2>
        </CardHeader>
        <CardContent>
          <form>
            <ResponsiveStack spacing="md">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border rounded-md"
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  className="w-full px-3 py-2 border rounded-md"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Message</label>
                <textarea
                  className="w-full px-3 py-2 border rounded-md"
                  rows={4}
                  placeholder="Enter your message"
                />
              </div>

              <ResponsiveSpacer size="sm" />

              <ResponsiveStack direction="horizontal" spacing="sm">
                <button
                  type="submit"
                  className="bg-blue-500 text-white px-6 py-2 rounded-md"
                >
                  Submit
                </button>
                <button
                  type="button"
                  className="bg-gray-200 text-gray-700 px-6 py-2 rounded-md"
                >
                  Cancel
                </button>
              </ResponsiveStack>
            </ResponsiveStack>
          </form>
        </CardContent>
      </Card>

      {/* Real-world Example: Article */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Real-world Example: Article Layout</h2>
        </CardHeader>
        <CardContent>
          <ResponsiveStack spacing="lg">
            <div>
              <h1 className="text-2xl md:text-4xl font-bold">Article Title</h1>
              <p className="text-sm text-muted-foreground mt-2">Published on January 15, 2024</p>
            </div>

            <ResponsiveSpacer size="md" />

            <ResponsiveStack spacing="md">
              <p className="text-sm md:text-base leading-relaxed">
                This is the first paragraph of the article. It introduces the topic and provides context for the reader. The spacing between paragraphs adapts to the screen size.
              </p>

              <p className="text-sm md:text-base leading-relaxed">
                This is the second paragraph. Notice how the vertical spacing between paragraphs increases on larger screens, making the content easier to read.
              </p>

              <p className="text-sm md:text-base leading-relaxed">
                This is the third paragraph. The responsive spacing ensures consistent vertical rhythm across all viewport sizes.
              </p>
            </ResponsiveStack>

            <ResponsiveSpacer size="lg" />

            <div className="bg-blue-50 p-4 md:p-6 rounded-lg">
              <p className="text-sm font-medium mb-2">Key Takeaway</p>
              <p className="text-sm md:text-base">
                Responsive spacing is essential for creating layouts that feel natural on all devices.
              </p>
            </div>
          </ResponsiveStack>
        </CardContent>
      </Card>
    </div>
  );
}

export default SpacingExamples;
