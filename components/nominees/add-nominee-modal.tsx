"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"
import { useSuccessModal } from "@/components/providers/success-modal-provider"
import { addNominee } from "@/app/actions/nominees"
import { getUserContacts } from "@/app/actions/contacts"
import type { Contact } from "@/app/actions/contacts"
import { X } from "lucide-react"
import { getPocketBase } from "@/lib/pocketbase/client"
import { getUser } from "@/lib/pocketbase/auth"
import { ContactAutocomplete } from "@/components/ui/contact-autocomplete"
import { ResponsiveForm } from "@/components/forms/responsive-form"

interface AddNomineeModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  existingNomineeEmails?: string[]
}

export function AddNomineeModal({ isOpen, onClose, onSuccess, existingNomineeEmails = [] }: AddNomineeModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string | null>(null)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [nomineeName, setNomineeName] = useState("")
  const [nomineeEmail, setNomineeEmail] = useState("")
  const [contacts, setContacts] = useState<Contact[]>([])
  const formRef = useRef<HTMLFormElement>(null)
  const { toast } = useToast()
  const { showSuccess } = useSuccessModal()

  useEffect(() => {
    if (isOpen) {
      getUserContacts().then((res) => {
        if (res.success) setContacts(res.contacts)
      })
    }
  }, [isOpen])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const formData = new FormData(e.currentTarget)
      // Use controlled values for name and email
      formData.set("name", nomineeName)
      formData.set("email", nomineeEmail)
      const email = nomineeEmail.trim().toLowerCase()

      // Check: Prevent user from adding themselves as a nominee
      try {
        const pb = getPocketBase();
        const model = pb.authStore.model as any;
        if (model?.email && model.email.trim().toLowerCase() === email) {
          toast({
            title: "Invalid Nominee",
            description: "You cannot add yourself as a nominee.",
            variant: "destructive",
          });
          setIsLoading(false);
          return;
        }
      } catch (e) {
        toast({
          title: "Error",
          description: "Could not verify current user.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      // Check: Prevent adding the same nominee twice
      if (existingNomineeEmails.includes(email)) {
        toast({
          title: "Duplicate Nominee",
          description: "This nominee has already been added.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      // Add selected categories to formData
      selectedCategories.forEach((category) => {
        formData.append("accessCategories", category)
      })

      const result = await addNominee(formData)

      if (result.success) {
        onClose()
        formRef.current?.reset()
        setProfilePhotoPreview(null)
        setSelectedCategories([])
        setNomineeName("")
        setNomineeEmail("")
        showSuccess("Nominee Added Successfully")
        onSuccess()
      } else {
        toast({
          title: "Error",
          description: `Failed to add nominee: ${result.error}`,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to add nominee: ${error}`,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => {
        setProfilePhotoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const toggleCategory = (category: string) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== category))
    } else {
      setSelectedCategories([...selectedCategories, category])
    }
  }

  const categoryGroups = [
    {
      group: "Finance",
      items: ["Transactions", "Debts and Loans", "Deposits and Investments"],
    },
    {
      group: "Financial Planning",
      items: ["Will and Successions", "Business Plans"],
    },
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full h-full sm:h-auto sm:max-w-[620px] max-h-[100vh] sm:max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>Add Nominee</DialogTitle>
        </DialogHeader>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
          <ResponsiveForm layout="double">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Nominee Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                value={nomineeName}
                onChange={(e) => setNomineeName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 h-11 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Id
              </label>
              <ContactAutocomplete
                id="email"
                name="email"
                contacts={contacts}
                value={nomineeEmail}
                onChange={setNomineeEmail}
                onSelectContact={(c) => { if (c.name) setNomineeName(c.name) }}
                placeholder="Enter email"
                cacheKey="nominee"
                required
                className="mt-1"
              />
            </div>
          </ResponsiveForm>

          <ResponsiveForm layout="double">
            <div>
              <label htmlFor="relationship" className="block text-sm font-medium text-gray-700">
                Relationship
              </label>
              <input
                type="text"
                id="relationship"
                name="relationship"
                className="mt-1 block w-full px-3 py-2 h-11 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                Phone No
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                className="mt-1 block w-full px-3 py-2 h-11 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </ResponsiveForm>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Information Sharing Access
            </label>
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
              <p className="text-sm text-green-800">
                <span className="font-semibold">✓ Family Section:</span> Always accessible (Insurance, Health Records, Family Vaults, Digital Accounts, Documents Store)
              </p>
            </div>
            <p className="text-xs text-gray-600 mb-3">
              Select additional sections to share. Access timing applies to selected sections only.
            </p>
            <div className="space-y-4">
              {categoryGroups.map(({ group, items }) => (
                <div key={group}>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{group}</p>
                  <div className="flex flex-wrap gap-2">
                    {items.map((item) => (
                      <div
                        key={item}
                        onClick={() => toggleCategory(item)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm cursor-pointer border transition-colors ${
                          selectedCategories.includes(item)
                            ? "bg-[#0a2642] text-white border-[#0a2642]"
                            : "bg-white text-gray-700 border-gray-300 hover:border-[#0a2642]"
                        }`}
                      >
                        {item}
                        {selectedCategories.includes(item) && <X className="h-3 w-3 ml-0.5" />}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {selectedCategories.length > 0 && (
              <p className="text-xs text-gray-500 mt-2">
                {selectedCategories.length} section{selectedCategories.length > 1 ? "s" : ""} selected
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Access Timing
            </label>
            <p className="text-xs text-gray-600 mb-3">
              This timing applies to Finance and Financial Planning sections only. Family section is always accessible.
            </p>
            <div className="space-y-3">
              <label className="flex items-start gap-3 p-3 border-2 rounded-lg cursor-pointer hover:border-[#0a2642] transition-colors">
                <input
                  type="radio"
                  name="access_level"
                  value="immediate"
                  defaultChecked
                  className="mt-1"
                />
                <div>
                  <p className="font-medium text-gray-900">Immediate Access</p>
                  <p className="text-sm text-gray-500">
                    Nominee will receive email notification and can access selected sections immediately
                  </p>
                </div>
              </label>
              <label className="flex items-start gap-3 p-3 border-2 rounded-lg cursor-pointer hover:border-[#0a2642] transition-colors">
                <input
                  type="radio"
                  name="access_level"
                  value="after_death"
                  className="mt-1"
                />
                <div>
                  <p className="font-medium text-gray-900">After Death</p>
                  <p className="text-sm text-gray-500">
                    Access granted only after death/health condition is confirmed by trustee
                  </p>
                </div>
              </label>
            </div>
          </div>

          <ResponsiveForm layout="double">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Profile Photo</label>
              <div className="flex items-center space-x-4">
                <div className="h-20 w-20 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center flex-shrink-0">
                  {profilePhotoPreview ? (
                    <img
                      src={profilePhotoPreview || "/placeholder.svg"}
                      alt="Profile Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-8 w-8 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  )}
                </div>
                <input
                  type="file"
                  id="profilePhoto"
                  name="profilePhoto"
                  accept="image/*"
                  onChange={handleProfilePhotoChange}
                  className="hidden"
                />
                <label
                  htmlFor="profilePhoto"
                  className="cursor-pointer py-2 px-3 h-11 flex items-center border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Browse Files
                </label>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Government ID</label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                <div className="space-y-1 text-center">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                  >
                    <path
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="flex text-sm text-gray-600">
                    <label
                      htmlFor="governmentId"
                      className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                    >
                      <span>Upload a file</span>
                      <input
                        id="governmentId"
                        name="governmentId"
                        type="file"
                        className="sr-only"
                        accept=".pdf,.jpg,.jpeg,.png"
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500">PDF, JPG, JPEG up to 10MB</p>
                </div>
              </div>
            </div>
          </ResponsiveForm>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading} className="w-full sm:w-auto h-11">
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} className="w-full sm:w-auto h-11">
              {isLoading ? "Submitting..." : "Submit"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
