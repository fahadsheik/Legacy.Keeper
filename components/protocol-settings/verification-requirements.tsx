'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Save } from 'lucide-react';

export function VerificationRequirements() {
  const [identityVerification, setIdentityVerification] = useState(true);
  const [documentVerification, setDocumentVerification] = useState(true);
  const [biometricVerification, setBiometricVerification] = useState(false);
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);
  const [verificationMethod, setVerificationMethod] = useState('government_id');
  const [documentTypes, setDocumentTypes] = useState({
    deathCertificate: true,
    governmentId: true,
    proofOfRelationship: true,
    legalAuthorization: false,
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Identity Verification</CardTitle>
          <CardDescription>Configure requirements for verifying user identity</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Require Identity Verification</Label>
              <p className="text-sm text-muted-foreground">
                All users must verify their identity before accessing sensitive data
              </p>
            </div>
            <Switch checked={identityVerification} onCheckedChange={setIdentityVerification} />
          </div>

          <div className="space-y-2">
            <Label>Verification Method</Label>
            <Select value={verificationMethod} onValueChange={setVerificationMethod}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="government_id">Government-Issued ID</SelectItem>
                <SelectItem value="passport">Passport</SelectItem>
                <SelectItem value="drivers_license">Driver's License</SelectItem>
                <SelectItem value="biometric">Biometric Verification</SelectItem>
                <SelectItem value="video_call">Video Call Verification</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Two-Factor Authentication</Label>
              <p className="text-sm text-muted-foreground">
                Require 2FA for all emergency access requests
              </p>
            </div>
            <Switch checked={twoFactorAuth} onCheckedChange={setTwoFactorAuth} />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Biometric Verification</Label>
              <p className="text-sm text-muted-foreground">
                Use fingerprint or face recognition for additional security
              </p>
            </div>
            <Switch checked={biometricVerification} onCheckedChange={setBiometricVerification} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Document Verification</CardTitle>
          <CardDescription>Specify required documents for emergency access</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Require Document Verification</Label>
              <p className="text-sm text-muted-foreground">
                Users must upload and verify required documents
              </p>
            </div>
            <Switch checked={documentVerification} onCheckedChange={setDocumentVerification} />
          </div>

          <div className="space-y-4">
            <Label>Required Document Types</Label>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="death-cert"
                  checked={documentTypes.deathCertificate}
                  onCheckedChange={(checked) =>
                    setDocumentTypes({ ...documentTypes, deathCertificate: checked as boolean })
                  }
                />
                <label htmlFor="death-cert" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Death Certificate (Official)
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="gov-id"
                  checked={documentTypes.governmentId}
                  onCheckedChange={(checked) =>
                    setDocumentTypes({ ...documentTypes, governmentId: checked as boolean })
                  }
                />
                <label htmlFor="gov-id" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Government-Issued ID
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="proof-relation"
                  checked={documentTypes.proofOfRelationship}
                  onCheckedChange={(checked) =>
                    setDocumentTypes({ ...documentTypes, proofOfRelationship: checked as boolean })
                  }
                />
                <label htmlFor="proof-relation" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Proof of Relationship
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="legal-auth"
                  checked={documentTypes.legalAuthorization}
                  onCheckedChange={(checked) =>
                    setDocumentTypes({ ...documentTypes, legalAuthorization: checked as boolean })
                  }
                />
                <label htmlFor="legal-auth" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Legal Authorization (Court Order, Power of Attorney)
                </label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button>
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
      </div>
    </div>
  );
}
