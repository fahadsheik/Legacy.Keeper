"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { updateFamilyMember } from "@/app/actions/family-vaults"
import { useToast } from "@/components/ui/use-toast"
import { useSuccessModal } from "@/components/providers/success-modal-provider"
import { X } from "lucide-react"
import type { FamilyMember } from "@/lib/pocketbase/types"
import { getMaxDobFor18 } from "@/lib/utils/age-validation"
import { format } from "date-fns"

interface EditMemberModalProps {
  isOpen: boolean
  onClose: () => void
  member: FamilyMember
}

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

export function EditMemberModal({ isOpen, onClose, member }: EditMemberModalProps) {
  const m = member as any
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [gender, setGender] = useState(m.gender || "")
  const [bloodGroup, setBloodGroup] = useState(m.blood_group || "")
  const { toast } = useToast()
  const { showSuccess } = useSuccessModal()

  const formatDateForInput = (d: string | null) => {
    if (!d) return ""
    try { return format(new Date(d), "yyyy-MM-dd") } catch { return "" }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const formData = new FormData(e.currentTarget)
      formData.set("gender", gender)
      formData.set("bloodGroup", bloodGroup)
      const result = await updateFamilyMember(member.id, formData)
      if (result.success) {
        onClose()
        showSuccess("Changes Saved Successfully")
        window.location.reload()
      } else {
        toast({ title: "Error", description: result.error || "Failed to update family member", variant: "destructive" })
      }
    } catch {
      toast({ title: "Error", description: "An unexpected error occurred", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex justify-between items-center">
            Edit Member
            <Button variant="ghost" size="icon" onClick={onClose} className="h-6 w-6"><X className="h-4 w-4" /></Button>
          </DialogTitle>
          <DialogDescription>Update family member details</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="memberName">Full Name <span className="text-red-500">*</span></Label>
                <Input id="memberName" name="memberName" defaultValue={member.member_name} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="relationship">Relationship</Label>
                <Input id="relationship" name="relationship" defaultValue={m.relationship || ""} placeholder="e.g. Spouse, Child" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <Input id="dob" name="dob" type="date" defaultValue={formatDateForInput(m.dob)} max={getMaxDobFor18()} min="1900-01-01" />
              </div>
              <div className="grid gap-2">
                <Label>Gender</Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="contactNumber">Contact Number</Label>
                <Input id="contactNumber" name="contactNumber" defaultValue={member.contact_number || ""} />
              </div>
              <div className="grid gap-2">
                <Label>Blood Group</Label>
                <Select value={bloodGroup} onValueChange={setBloodGroup}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {BLOOD_GROUPS.map(bg => <SelectItem key={bg} value={bg}>{bg}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save Changes"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
