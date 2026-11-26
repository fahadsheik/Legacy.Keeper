"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Shield, Calendar, Lock, Eye, Database, UserCheck } from "lucide-react";
import Link from "next/link";

export default function PrivacyPage() {
  const lastUpdated = "January 1, 2024";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>Last updated: {lastUpdated}</span>
                </div>
                <Badge variant="outline">Version 1.0</Badge>
              </div>
            </div>
            <Shield className="h-8 w-8 text-gray-400" />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Table of Contents */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="text-lg">Table of Contents</CardTitle>
              </CardHeader>
              <CardContent>
                <nav className="space-y-2">
                  <a href="#overview" className="block text-sm text-blue-600 hover:text-blue-800">
                    1. Overview
                  </a>
                  <a href="#information" className="block text-sm text-blue-600 hover:text-blue-800">
                    2. Information We Collect
                  </a>
                  <a href="#usage" className="block text-sm text-blue-600 hover:text-blue-800">
                    3. How We Use Information
                  </a>
                  <a href="#sharing" className="block text-sm text-blue-600 hover:text-blue-800">
                    4. Information Sharing
                  </a>
                  <a href="#security" className="block text-sm text-blue-600 hover:text-blue-800">
                    5. Data Security
                  </a>
                  <a href="#retention" className="block text-sm text-blue-600 hover:text-blue-800">
                    6. Data Retention
                  </a>
                  <a href="#rights" className="block text-sm text-blue-600 hover:text-blue-800">
                    7. Your Rights
                  </a>
                  <a href="#cookies" className="block text-sm text-blue-600 hover:text-blue-800">
                    8. Cookies & Tracking
                  </a>
                  <a href="#international" className="block text-sm text-blue-600 hover:text-blue-800">
                    9. International Transfers
                  </a>
                  <a href="#children" className="block text-sm text-blue-600 hover:text-blue-800">
                    10. Children's Privacy
                  </a>
                  <a href="#changes" className="block text-sm text-blue-600 hover:text-blue-800">
                    11. Policy Changes
                  </a>
                  <a href="#contact" className="block text-sm text-blue-600 hover:text-blue-800">
                    12. Contact Us
                  </a>
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card>
              <CardContent className="p-8">
                <ScrollArea className="h-[800px] pr-4">
                  <div className="space-y-8">
                    {/* Introduction */}
                    <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                      <div className="flex items-start gap-3">
                        <Shield className="h-6 w-6 text-blue-600 mt-1" />
                        <div>
                          <h3 className="font-semibold text-blue-900 mb-2">Your Privacy Matters</h3>
                          <p className="text-blue-800 text-sm">
                            At Legacy Keeper, we are committed to protecting your privacy and securing your personal and financial information. 
                            This policy explains how we collect, use, and safeguard your data.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Section 1 */}
                    <section id="overview">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Overview</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          Legacy Keeper Inc. ("we," "us," or "our") operates the Legacy Keeper platform, a comprehensive financial management and legacy planning service. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our service.
                        </p>
                        <p>
                          We understand that you are entrusting us with sensitive financial and personal information. We take this responsibility seriously and have implemented robust security measures and privacy practices to protect your data.
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 2 */}
                    <section id="information">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Information We Collect</h2>
                      <div className="prose prose-gray max-w-none">
                        <h3 className="text-lg font-semibold mb-3">Personal Information</h3>
                        <p>We collect information you provide directly to us, including:</p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Name, email address, and phone number</li>
                          <li>Date of birth and government identification</li>
                          <li>Financial account information and transaction data</li>
                          <li>Investment and insurance policy details</li>
                          <li>Health records and family information (when provided)</li>
                          <li>Documents and files you upload to our platform</li>
                        </ul>

                        <h3 className="text-lg font-semibold mb-3 mt-6">Automatically Collected Information</h3>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Device information (IP address, browser type, operating system)</li>
                          <li>Usage data (pages visited, features used, time spent)</li>
                          <li>Log files and error reports</li>
                          <li>Cookies and similar tracking technologies</li>
                        </ul>

                        <h3 className="text-lg font-semibold mb-3 mt-6">Information from Third Parties</h3>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Financial institutions (with your consent)</li>
                          <li>Identity verification services</li>
                          <li>Payment processors</li>
                        </ul>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 3 */}
                    <section id="usage">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">3. How We Use Your Information</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>We use your information to:</p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Provide and maintain our financial management services</li>
                          <li>Process transactions and manage your account</li>
                          <li>Communicate with you about your account and our services</li>
                          <li>Provide customer support and respond to inquiries</li>
                          <li>Improve our services and develop new features</li>
                          <li>Ensure security and prevent fraud</li>
                          <li>Comply with legal obligations and regulatory requirements</li>
                          <li>Send important notifications and service updates</li>
                        </ul>

                        <div className="bg-green-50 p-4 rounded-lg border border-green-200 mt-4">
                          <div className="flex items-start gap-2">
                            <UserCheck className="h-5 w-5 text-green-600 mt-0.5" />
                            <p className="text-green-800 text-sm">
                              <strong>Your Control:</strong> You can control how we use your information through your account settings. 
                              We will never use your financial data for marketing purposes without your explicit consent.
                            </p>
                          </div>
                        </div>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 4 */}
                    <section id="sharing">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Information Sharing and Disclosure</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>We do not sell, trade, or rent your personal information. We may share your information only in the following circumstances:</p>
                        
                        <h3 className="text-lg font-semibold mb-3">With Your Consent</h3>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Designated nominees and trustees (as configured by you)</li>
                          <li>Financial institutions for account linking</li>
                          <li>Third-party services you explicitly authorize</li>
                        </ul>

                        <h3 className="text-lg font-semibold mb-3 mt-6">Service Providers</h3>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Cloud storage and hosting providers</li>
                          <li>Payment processors</li>
                          <li>Identity verification services</li>
                          <li>Customer support platforms</li>
                        </ul>

                        <h3 className="text-lg font-semibold mb-3 mt-6">Legal Requirements</h3>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>To comply with applicable laws and regulations</li>
                          <li>To respond to legal process or government requests</li>
                          <li>To protect our rights and prevent fraud</li>
                          <li>In connection with a business transfer or merger</li>
                        </ul>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 5 */}
                    <section id="security">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Data Security</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>We implement comprehensive security measures to protect your information:</p>
                        
                        <h3 className="text-lg font-semibold mb-3">Technical Safeguards</h3>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>End-to-end encryption for sensitive data</li>
                          <li>TLS/SSL encryption for data transmission</li>
                          <li>Advanced firewall and intrusion detection systems</li>
                          <li>Regular security audits and penetration testing</li>
                          <li>Multi-factor authentication options</li>
                        </ul>

                        <h3 className="text-lg font-semibold mb-3 mt-6">Administrative Safeguards</h3>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Strict access controls and employee training</li>
                          <li>Background checks for personnel with data access</li>
                          <li>Regular security awareness training</li>
                          <li>Incident response and breach notification procedures</li>
                        </ul>

                        <h3 className="text-lg font-semibold mb-3 mt-6">Physical Safeguards</h3>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Secure data centers with 24/7 monitoring</li>
                          <li>Biometric access controls</li>
                          <li>Environmental controls and backup power systems</li>
                        </ul>

                        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 mt-4">
                          <div className="flex items-start gap-2">
                            <Lock className="h-5 w-5 text-yellow-600 mt-0.5" />
                            <p className="text-yellow-800 text-sm">
                              <strong>Security Notice:</strong> While we implement robust security measures, no system is 100% secure. 
                              Please use strong passwords and report any suspicious activity immediately.
                            </p>
                          </div>
                        </div>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 6 */}
                    <section id="retention">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Data Retention</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>We retain your information for as long as necessary to:</p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Provide our services to you</li>
                          <li>Comply with legal and regulatory requirements</li>
                          <li>Resolve disputes and enforce agreements</li>
                          <li>Maintain business records for legitimate purposes</li>
                        </ul>
                        <p>
                          When you close your account, we will delete or anonymize your personal information within 90 days, 
                          except where we are required to retain it for legal or regulatory purposes.
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 7 */}
                    <section id="rights">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Your Privacy Rights</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>You have the following rights regarding your personal information:</p>
                        
                        <h3 className="text-lg font-semibold mb-3">Access and Portability</h3>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Request a copy of your personal information</li>
                          <li>Export your data in a portable format</li>
                          <li>View how your information is being used</li>
                        </ul>

                        <h3 className="text-lg font-semibold mb-3 mt-6">Correction and Updates</h3>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Update your account information at any time</li>
                          <li>Correct inaccurate or incomplete data</li>
                          <li>Request verification of data accuracy</li>
                        </ul>

                        <h3 className="text-lg font-semibold mb-3 mt-6">Deletion and Restriction</h3>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Request deletion of your personal information</li>
                          <li>Restrict processing of your data</li>
                          <li>Object to certain uses of your information</li>
                        </ul>

                        <p className="mt-4">
                          To exercise these rights, please contact us using the information provided in the Contact section below.
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 8 */}
                    <section id="cookies">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Cookies and Tracking Technologies</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>We use cookies and similar technologies to:</p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Remember your preferences and settings</li>
                          <li>Authenticate your identity and maintain sessions</li>
                          <li>Analyze usage patterns and improve our services</li>
                          <li>Provide personalized content and features</li>
                        </ul>

                        <h3 className="text-lg font-semibold mb-3 mt-6">Types of Cookies We Use</h3>
                        <ul className="list-disc pl-6 space-y-2">
                          <li><strong>Essential Cookies:</strong> Required for basic functionality</li>
                          <li><strong>Performance Cookies:</strong> Help us understand how you use our service</li>
                          <li><strong>Functional Cookies:</strong> Remember your preferences</li>
                          <li><strong>Analytics Cookies:</strong> Provide insights for service improvement</li>
                        </ul>

                        <p className="mt-4">
                          You can control cookies through your browser settings, but disabling certain cookies may affect functionality.
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 9 */}
                    <section id="international">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">9. International Data Transfers</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          Your information may be transferred to and processed in countries other than your own. 
                          We ensure that such transfers comply with applicable data protection laws through:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Adequacy decisions by relevant authorities</li>
                          <li>Standard contractual clauses</li>
                          <li>Binding corporate rules</li>
                          <li>Your explicit consent where required</li>
                        </ul>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 10 */}
                    <section id="children">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Children's Privacy</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          Our service is not intended for children under 18 years of age. We do not knowingly collect 
                          personal information from children under 18. If we become aware that we have collected 
                          personal information from a child under 18, we will take steps to delete such information.
                        </p>
                        <p>
                          If you are a parent or guardian and believe your child has provided us with personal information, 
                          please contact us immediately.
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 11 */}
                    <section id="changes">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Changes to This Privacy Policy</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          We may update this Privacy Policy from time to time to reflect changes in our practices or applicable laws. 
                          We will notify you of material changes by:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Posting the updated policy on our website</li>
                          <li>Sending email notifications to registered users</li>
                          <li>Displaying prominent notices in our application</li>
                        </ul>
                        <p>
                          We encourage you to review this Privacy Policy periodically to stay informed about how we protect your information.
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 12 */}
                    <section id="contact">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">12. Contact Us</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          If you have questions about this Privacy Policy or our privacy practices, please contact us:
                        </p>
                        <div className="bg-gray-50 p-4 rounded-lg mt-4">
                          <p><strong>Privacy Officer</strong></p>
                          <p><strong>Legacy Keeper Inc.</strong></p>
                          <p>Email: privacy@legacykeeper.com</p>
                          <p>Phone: +1 (555) 123-4567</p>
                          <p>Address: [Your Business Address]</p>
                        </div>
                        <p className="mt-4">
                          For data protection inquiries in the EU, you may also contact your local data protection authority.
                        </p>
                      </div>
                    </section>

                    {/* Footer */}
                    <div className="bg-gray-50 p-6 rounded-lg mt-8">
                      <p className="text-sm text-gray-600 text-center">
                        This Privacy Policy is effective as of {lastUpdated}. 
                        <br />
                        <Link href="/terms" className="text-blue-600 hover:text-blue-800">
                          View our Terms of Service
                        </Link>
                      </p>
                    </div>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}