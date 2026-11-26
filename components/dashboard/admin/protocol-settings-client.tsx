"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Settings, Shield, Bell, FileText, AlertTriangle, Save,
  Clock, Users, CheckCircle, Mail, Phone,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type ProtocolSettings = {
  // Access Rules
  defaultAccessDuration: number;
  maxAccessDuration: number;
  requireSecondApproval: boolean;
  secondApprovalThreshold: string;
  autoExpireAccess: boolean;
  
  // Verification Requirements
  requiredDocuments: string[];
  identityVerification: boolean;
  relationshipVe