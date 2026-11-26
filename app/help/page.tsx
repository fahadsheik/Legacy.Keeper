"use client";

export const dynamic = 'force-dynamic';

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { TutorialButton } from "@/components/tutorial-button-simple";
import { 
  HelpCircle, 
  Search, 
  MessageCircle, 
  Mail, 
  Phone, 
  FileText, 
  Video, 
  BookOpen,
  Send,
  CheckCircle,
  Clock,
  Users,
  Shield,
  DollarSign
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    category: "general"
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const faqCategories = [
    {
      id: "getting-started",
      title: "Getting Started",
      icon: <BookOpen className="h-4 w-4" />,
      faqs: [
        {
          question: "How do I create my first transaction?",
          answer: "To create your first transaction, navigate to the Dashboard and click on 'Add Transaction'. Fill in the required details like amount, description, and payment mode, then click 'Save'."
        },
        {
          question: "How do I add a nominee?",
          answer: "Go to the Nominees section in your dashboard, click 'Add Nominee', enter their email address and select the access permissions you want to grant them."
        },
        {
          question: "What is the difference between a nominee and trustee?",
          answer: "A nominee is someone you designate to inherit or manage your assets, while a trustee is someone who helps manage your affairs during your lifetime or acts on behalf of beneficiaries."
        }
      ]
    },
    {
      id: "account-security",
      title: "Account & Security",
      icon: <Shield className="h-4 w-4" />,
      faqs: [
        {
          question: "How do I change my password?",
          answer: "Go to Settings > Security tab, enter your current password and new password, then click 'Update Password'."
        },
        {
          question: "Is my financial data secure?",
          answer: "Yes, we use bank-level encryption and security measures. All data is encrypted in transit and at rest, and we follow industry best practices for data protection."
        },
        {
          question: "Can I enable two-factor authentication?",
          answer: "Two-factor authentication is coming soon. You'll be notified when this feature becomes available."
        }
      ]
    },
    {
      id: "financial-management",
      title: "Financial Management",
      icon: <DollarSign className="h-4 w-4" />,
      faqs: [
        {
          question: "How do I track my investments?",
          answer: "Use the 'Deposits and Investments' section to add and track your investment portfolios, including stocks, bonds, mutual funds, and other assets."
        },
        {
          question: "Can I categorize my transactions?",
          answer: "Yes, when creating transactions, you can specify the type (Paid/Received) and add descriptions to categorize your expenses and income."
        },
        {
          question: "How do I generate financial reports?",
          answer: "Financial reports are automatically generated and available in your dashboard. You can also export transaction data for custom analysis."
        }
      ]
    },
    {
      id: "family-features",
      title: "Family Features",
      icon: <Users className="h-4 w-4" />,
      faqs: [
        {
          question: "How do Family Vaults work?",
          answer: "Family Vaults are secure spaces where you can store important documents and information that can be shared with designated family members or nominees."
        },
        {
          question: "Can I share health records with family?",
          answer: "Yes, you can add health records and control who has access to them through the nominee and trustee permission system."
        },
        {
          question: "How do I manage digital accounts for my family?",
          answer: "Use the Digital Accounts section to store login information and subscription details that your nominees or trustees might need access to."
        }
      ]
    }
  ];

  const quickLinks = [
    {
      title: "User Guide",
      description: "Complete guide to using Legacy Keeper",
      icon: <BookOpen className="h-5 w-5" />,
      href: "/help/user-guide"
    },
    {
      title: "Video Tutorials",
      description: "Step-by-step video tutorials",
      icon: <Video className="h-5 w-5" />,
      href: "/help/videos"
    },
    {
      title: "API Documentation",
      description: "For developers and integrations",
      icon: <FileText className="h-5 w-5" />,
      href: "/help/api-docs"
    }
  ];

  const filteredFAQs = faqCategories.map(category => ({
    ...category,
    faqs: category.faqs.filter(faq => 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.faqs.length > 0);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Message sent successfully",
        description: "We'll get back to you within 24 hours.",
      });

      setContactForm({
        name: "",
        email: "",
        subject: "",
        message: "",
        category: "general"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b help-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="flex items-center justify-center gap-4 mb-4">
              <h1 className="text-3xl font-bold text-gray-900">Help & Support</h1>
              <TutorialButton />
            </div>
            <p className="text-lg text-gray-600 mb-8">
              Find answers to your questions and get the help you need
            </p>
            
            {/* Search */}
            <div className="max-w-2xl mx-auto relative faq-search">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Search for help articles, FAQs, and guides..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 py-3 text-lg"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Links */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {quickLinks.map((link) => (
                <Card key={link.title} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                        {link.icon}
                      </div>
                      <h3 className="font-semibold">{link.title}</h3>
                    </div>
                    <p className="text-sm text-gray-600">{link.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* FAQ Sections */}
            <div className="space-y-6 faq-categories">
              <h2 className="text-2xl font-bold text-gray-900">Frequently Asked Questions</h2>
              
              {filteredFAQs.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <HelpCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
                    <p className="text-gray-500">
                      Try adjusting your search terms or browse all categories below.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                filteredFAQs.map((category) => (
                  <Card key={category.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        {category.icon}
                        {category.title}
                        <Badge variant="outline">{category.faqs.length}</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Accordion type="single" collapsible className="w-full">
                        {category.faqs.map((faq, index) => (
                          <AccordionItem key={index} value={`${category.id}-${index}`}>
                            <AccordionTrigger className="text-left">
                              {faq.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-gray-600">
                              {faq.answer}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Support */}
            <Card className="contact-support">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Contact Support
                </CardTitle>
                <CardDescription>
                  Can't find what you're looking for? Get in touch with our support team.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    <Send className="h-4 w-4 mr-2" />
                    {isSubmitting ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle>Other Ways to Reach Us</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="font-medium">Email Support</p>
                    <p className="text-sm text-gray-600">support@legacykeeper.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="font-medium">Phone Support</p>
                    <p className="text-sm text-gray-600">+1 (555) 123-4567</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="font-medium">Support Hours</p>
                    <p className="text-sm text-gray-600">Mon-Fri, 9 AM - 6 PM EST</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  System Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">All Systems</span>
                    <Badge className="bg-green-100 text-green-800">Operational</Badge>
                  </div>
                  <p className="text-xs text-gray-500">
                    Last updated: {new Date().toLocaleString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}