"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText, Calendar, Shield, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function TermsPage() {
  const lastUpdated = "January 1, 2024";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Terms of Service</h1>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>Last updated: {lastUpdated}</span>
                </div>
                <Badge variant="outline">Version 1.0</Badge>
              </div>
            </div>
            <FileText className="h-8 w-8 text-gray-400" />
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
                  <a href="#acceptance" className="block text-sm text-blue-600 hover:text-blue-800">
                    1. Acceptance of Terms
                  </a>
                  <a href="#description" className="block text-sm text-blue-600 hover:text-blue-800">
                    2. Service Description
                  </a>
                  <a href="#eligibility" className="block text-sm text-blue-600 hover:text-blue-800">
                    3. Eligibility
                  </a>
                  <a href="#account" className="block text-sm text-blue-600 hover:text-blue-800">
                    4. User Accounts
                  </a>
                  <a href="#privacy" className="block text-sm text-blue-600 hover:text-blue-800">
                    5. Privacy and Data
                  </a>
                  <a href="#conduct" className="block text-sm text-blue-600 hover:text-blue-800">
                    6. User Conduct
                  </a>
                  <a href="#content" className="block text-sm text-blue-600 hover:text-blue-800">
                    7. Content and Data
                  </a>
                  <a href="#security" className="block text-sm text-blue-600 hover:text-blue-800">
                    8. Security
                  </a>
                  <a href="#fees" className="block text-sm text-blue-600 hover:text-blue-800">
                    9. Fees and Payment
                  </a>
                  <a href="#termination" className="block text-sm text-blue-600 hover:text-blue-800">
                    10. Termination
                  </a>
                  <a href="#disclaimers" className="block text-sm text-blue-600 hover:text-blue-800">
                    11. Disclaimers
                  </a>
                  <a href="#limitation" className="block text-sm text-blue-600 hover:text-blue-800">
                    12. Limitation of Liability
                  </a>
                  <a href="#governing" className="block text-sm text-blue-600 hover:text-blue-800">
                    13. Governing Law
                  </a>
                  <a href="#changes" className="block text-sm text-blue-600 hover:text-blue-800">
                    14. Changes to Terms
                  </a>
                  <a href="#contact" className="block text-sm text-blue-600 hover:text-blue-800">
                    15. Contact Information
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
                          <h3 className="font-semibold text-blue-900 mb-2">Important Notice</h3>
                          <p className="text-blue-800 text-sm">
                            Please read these Terms of Service carefully before using Legacy Keeper. 
                            By accessing or using our service, you agree to be bound by these terms.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Section 1 */}
                    <section id="acceptance">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Acceptance of Terms</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          By accessing and using Legacy Keeper ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
                        </p>
                        <p>
                          These Terms of Service ("Terms") govern your use of Legacy Keeper's financial management and legacy planning platform operated by Legacy Keeper Inc. ("we," "us," or "our").
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 2 */}
                    <section id="description">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Service Description</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          Legacy Keeper is a comprehensive financial management and legacy planning platform that allows users to:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Track and manage financial transactions</li>
                          <li>Store and organize important documents</li>
                          <li>Manage investment portfolios and insurance policies</li>
                          <li>Designate nominees and trustees for asset management</li>
                          <li>Plan for succession and legacy management</li>
                          <li>Maintain family health records and digital accounts</li>
                        </ul>
                        <p>
                          We reserve the right to modify, suspend, or discontinue any part of the Service at any time with or without notice.
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 3 */}
                    <section id="eligibility">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Eligibility</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          You must be at least 18 years old to use this Service. By using the Service, you represent and warrant that:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>You are at least 18 years of age</li>
                          <li>You have the legal capacity to enter into this agreement</li>
                          <li>You will provide accurate and complete information</li>
                          <li>You will keep your account information up to date</li>
                        </ul>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 4 */}
                    <section id="account">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">4. User Accounts</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          To access certain features of the Service, you must create an account. You are responsible for:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Maintaining the confidentiality of your account credentials</li>
                          <li>All activities that occur under your account</li>
                          <li>Notifying us immediately of any unauthorized use</li>
                          <li>Ensuring your account information is accurate and current</li>
                        </ul>
                        <p>
                          We reserve the right to suspend or terminate accounts that violate these Terms or are inactive for extended periods.
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 5 */}
                    <section id="privacy">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Privacy and Data Protection</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          Your privacy is important to us. Our Privacy Policy explains how we collect, use, and protect your information. By using the Service, you consent to our data practices as described in our Privacy Policy.
                        </p>
                        <p>
                          We implement industry-standard security measures to protect your financial and personal data, including:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>End-to-end encryption for sensitive data</li>
                          <li>Secure data storage and transmission</li>
                          <li>Regular security audits and updates</li>
                          <li>Access controls and authentication measures</li>
                        </ul>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 6 */}
                    <section id="conduct">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">6. User Conduct</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          You agree not to use the Service to:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Violate any applicable laws or regulations</li>
                          <li>Infringe on the rights of others</li>
                          <li>Upload malicious code or attempt to breach security</li>
                          <li>Use the Service for fraudulent or illegal activities</li>
                          <li>Interfere with the proper functioning of the Service</li>
                          <li>Attempt to gain unauthorized access to other accounts</li>
                        </ul>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 7 */}
                    <section id="content">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Content and Data Ownership</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          You retain ownership of all content and data you upload to the Service. By using the Service, you grant us a limited license to:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Store and process your data to provide the Service</li>
                          <li>Create backups and ensure data availability</li>
                          <li>Analyze usage patterns to improve the Service (anonymized data only)</li>
                        </ul>
                        <p>
                          We will not share your personal financial data with third parties without your explicit consent, except as required by law.
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 8 */}
                    <section id="security">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Security</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          While we implement robust security measures, you acknowledge that:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>No system is completely secure</li>
                          <li>You are responsible for maintaining strong passwords</li>
                          <li>You should regularly review your account for unauthorized activity</li>
                          <li>You must report security incidents promptly</li>
                        </ul>
                        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 mt-4">
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                            <p className="text-yellow-800 text-sm">
                              <strong>Security Notice:</strong> Never share your login credentials with others. 
                              Legacy Keeper will never ask for your password via email or phone.
                            </p>
                          </div>
                        </div>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 9 */}
                    <section id="fees">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Fees and Payment</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          Legacy Keeper offers both free and premium features. Premium features require a subscription fee. By subscribing, you agree to:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Pay all applicable fees as described in our pricing</li>
                          <li>Provide accurate billing information</li>
                          <li>Authorize automatic renewal unless cancelled</li>
                          <li>Accept responsibility for all charges on your account</li>
                        </ul>
                        <p>
                          Fees are non-refundable except as required by law or as specified in our refund policy.
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 10 */}
                    <section id="termination">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Termination</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          Either party may terminate this agreement at any time. Upon termination:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Your access to the Service will be suspended</li>
                          <li>You may download your data for a limited period</li>
                          <li>We may delete your data after the retention period</li>
                          <li>Outstanding fees remain due and payable</li>
                        </ul>
                        <p>
                          We reserve the right to terminate accounts that violate these Terms immediately and without notice.
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 11 */}
                    <section id="disclaimers">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Disclaimers</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND. WE DISCLAIM ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE</li>
                          <li>ACCURACY, RELIABILITY, OR COMPLETENESS OF INFORMATION</li>
                          <li>UNINTERRUPTED OR ERROR-FREE OPERATION</li>
                          <li>SECURITY OR FREEDOM FROM VIRUSES</li>
                        </ul>
                        <p>
                          Legacy Keeper is not a financial advisor. The Service provides tools for organization and planning but does not constitute financial, legal, or tax advice.
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 12 */}
                    <section id="limitation">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">12. Limitation of Liability</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          TO THE MAXIMUM EXTENT PERMITTED BY LAW, LEGACY KEEPER SHALL NOT BE LIABLE FOR:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES</li>
                          <li>LOSS OF PROFITS, DATA, OR BUSINESS OPPORTUNITIES</li>
                          <li>DAMAGES EXCEEDING THE FEES PAID IN THE LAST 12 MONTHS</li>
                          <li>THIRD-PARTY ACTIONS OR CONTENT</li>
                        </ul>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 13 */}
                    <section id="governing">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">13. Governing Law</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          These Terms are governed by the laws of [Your Jurisdiction] without regard to conflict of law principles. Any disputes will be resolved through binding arbitration or in the courts of [Your Jurisdiction].
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 14 */}
                    <section id="changes">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">14. Changes to Terms</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          We may update these Terms from time to time. We will notify you of material changes by:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Posting the updated Terms on our website</li>
                          <li>Sending email notifications to registered users</li>
                          <li>Displaying in-app notifications</li>
                        </ul>
                        <p>
                          Continued use of the Service after changes constitutes acceptance of the new Terms.
                        </p>
                      </div>
                    </section>

                    <Separator />

                    {/* Section 15 */}
                    <section id="contact">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">15. Contact Information</h2>
                      <div className="prose prose-gray max-w-none">
                        <p>
                          If you have questions about these Terms, please contact us:
                        </p>
                        <div className="bg-gray-50 p-4 rounded-lg mt-4">
                          <p><strong>Legacy Keeper Inc.</strong></p>
                          <p>Email: legal@legacykeeper.com</p>
                          <p>Phone: +1 (555) 123-4567</p>
                          <p>Address: [Your Business Address]</p>
                        </div>
                      </div>
                    </section>

                    {/* Footer */}
                    <div className="bg-gray-50 p-6 rounded-lg mt-8">
                      <p className="text-sm text-gray-600 text-center">
                        These Terms of Service are effective as of {lastUpdated}. 
                        <br />
                        <Link href="/privacy" className="text-blue-600 hover:text-blue-800">
                          View our Privacy Policy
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