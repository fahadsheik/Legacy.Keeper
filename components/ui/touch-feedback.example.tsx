/**
 * Touch Feedback Examples
 * 
 * This file demonstrates various touch feedback implementations
 * for different interactive element types.
 */

"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { getTouchFeedback, useRipple } from "@/lib/touch-feedback";

export function TouchFeedbackExamples() {
  const [checked, setChecked] = React.useState(false);
  const [switchValue, setSwitchValue] = React.useState(false);
  const [radioValue, setRadioValue] = React.useState("option1");

  return (
    <div className="container mx-auto p-4 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Touch Feedback Examples</h1>
        <p className="text-muted-foreground">
          Test these interactive elements on a touch device to see the visual feedback.
        </p>
      </div>

      {/* Button Examples */}
      <Card>
        <CardHeader>
          <CardTitle>Buttons</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <Button variant="default">Default Button</Button>
            <Button variant="secondary">Secondary Button</Button>
            <Button variant="outline">Outline Button</Button>
            <Button variant="ghost">Ghost Button</Button>
            <Button variant="destructive">Destructive Button</Button>
            <Button variant="link">Link Button</Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Tap any button to see the scale feedback (97% scale on active state)
          </p>
        </CardContent>
      </Card>

      {/* Input Examples */}
      <Card>
        <CardHeader>
          <CardTitle>Form Inputs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="example-input">Text Input</Label>
            <Input id="example-input" placeholder="Tap to focus and see ring feedback" />
          </div>
          <p className="text-sm text-muted-foreground">
            Tap the input to see the enhanced focus ring on touch devices
          </p>
        </CardContent>
      </Card>

      {/* Checkbox and Radio Examples */}
      <Card>
        <CardHeader>
          <CardTitle>Checkboxes and Radio Buttons</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="example-checkbox"
              checked={checked}
              onCheckedChange={(value) => setChecked(value as boolean)}
            />
            <Label htmlFor="example-checkbox">
              Tap to toggle (95% scale on active state)
            </Label>
          </div>

          <div className="space-y-2">
            <Label>Radio Group</Label>
            <RadioGroup value={radioValue} onValueChange={setRadioValue}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="option1" id="option1" />
                <Label htmlFor="option1">Option 1</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="option2" id="option2" />
                <Label htmlFor="option2">Option 2</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="option3" id="option3" />
                <Label htmlFor="option3">Option 3</Label>
              </div>
            </RadioGroup>
          </div>

          <p className="text-sm text-muted-foreground">
            Tap checkboxes or radio buttons to see the scale feedback
          </p>
        </CardContent>
      </Card>

      {/* Switch Example */}
      <Card>
        <CardHeader>
          <CardTitle>Switch</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="example-switch"
              checked={switchValue}
              onCheckedChange={setSwitchValue}
            />
            <Label htmlFor="example-switch">
              Toggle switch (95% scale on active state)
            </Label>
          </div>
          <p className="text-sm text-muted-foreground">
            Tap the switch to see the scale feedback
          </p>
        </CardContent>
      </Card>

      {/* Tabs Example */}
      <Card>
        <CardHeader>
          <CardTitle>Tabs</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="tab1">
            <TabsList>
              <TabsTrigger value="tab1">Tab 1</TabsTrigger>
              <TabsTrigger value="tab2">Tab 2</TabsTrigger>
              <TabsTrigger value="tab3">Tab 3</TabsTrigger>
            </TabsList>
            <TabsContent value="tab1">
              <p className="text-sm">Content for Tab 1</p>
            </TabsContent>
            <TabsContent value="tab2">
              <p className="text-sm">Content for Tab 2</p>
            </TabsContent>
            <TabsContent value="tab3">
              <p className="text-sm">Content for Tab 3</p>
            </TabsContent>
          </Tabs>
          <p className="text-sm text-muted-foreground mt-4">
            Tap tabs to see the background color feedback
          </p>
        </CardContent>
      </Card>

      {/* Clickable Card Example */}
      <Card>
        <CardHeader>
          <CardTitle>Clickable Cards</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Card clickable onClick={() => alert("Card clicked!")}>
            <CardContent className="p-6">
              <p className="font-medium">Clickable Card</p>
              <p className="text-sm text-muted-foreground">
                Tap this card to see the scale feedback (99% scale)
              </p>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      {/* Custom Touch Feedback Example */}
      <Card>
        <CardHeader>
          <CardTitle>Custom Touch Feedback</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            className={getTouchFeedback("listItem", "p-4 border rounded-md cursor-pointer")}
            onClick={() => alert("List item clicked!")}
          >
            <p className="font-medium">Custom List Item</p>
            <p className="text-sm text-muted-foreground">
              Tap to see background highlight feedback
            </p>
          </div>

          <div
            className={getTouchFeedback("icon", "p-4 border rounded-md cursor-pointer inline-flex items-center justify-center")}
            onClick={() => alert("Icon clicked!")}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <p className="text-sm text-muted-foreground">
            Custom elements using getTouchFeedback utility
          </p>
        </CardContent>
      </Card>

      {/* Ripple Effect Example */}
      <RippleExample />

      {/* Testing Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Testing Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm">
            <strong>On Touch Devices:</strong> Tap any interactive element to see immediate visual feedback.
          </p>
          <p className="text-sm">
            <strong>On Desktop:</strong> Use Chrome DevTools device emulation (Ctrl+Shift+M) to test touch interactions.
          </p>
          <p className="text-sm">
            <strong>Accessibility:</strong> All elements maintain keyboard focus indicators and respect reduced motion preferences.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Ripple Effect Example Component
 */
function RippleExample() {
  const rippleHandler = useRipple();
  const customRippleHandler = useRipple({
    color: "rgba(59, 130, 246, 0.4)",
    duration: 800,
    opacity: 0.5,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ripple Effect</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <button
          onMouseDown={rippleHandler}
          onTouchStart={rippleHandler}
          className="relative overflow-hidden bg-primary text-primary-foreground px-6 py-3 rounded-md active:scale-[0.97] touch-manipulation transition-transform duration-100"
        >
          Default Ripple Effect
        </button>

        <button
          onMouseDown={customRippleHandler}
          onTouchStart={customRippleHandler}
          className="relative overflow-hidden bg-blue-500 text-white px-6 py-3 rounded-md active:scale-[0.97] touch-manipulation transition-transform duration-100"
        >
          Custom Blue Ripple
        </button>

        <p className="text-sm text-muted-foreground">
          Tap or click these buttons to see the ripple animation effect
        </p>
      </CardContent>
    </Card>
  );
}

export default TouchFeedbackExamples;
