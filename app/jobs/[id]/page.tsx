"use client"

import { notFound, useParams } from "next/navigation"
import type { Job, JobApplication } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Check, Mail, MapPin, Building, Calendar } from "lucide-react"
import Link from "next/link"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/hooks/use-toast"
import { v4 as uuidv4 } from "uuid"
import Image from "next/image"
import { useUser } from "@/lib/supabase/use-user"
import { useEffect, useState } from "react"
import { jobs } from "@/lib/data"

function JobDetailSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Skeleton className="h-9 w-40 mb-4" />
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-5 w-1/4 mt-2" />
          <div className="flex flex-wrap gap-4 pt-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-6 w-36" />
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <div className="flex gap-4">
            <Skeleton className="h-12 w-32" />
            <Skeleton className="h-12 w-32" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Simple component for WhatsApp icon
const WhatsAppIcon = () => (
  <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2">
    <path
      fill="currentColor"
      d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.356 24l6.249-1.654a11.85 11.85 0 005.441 1.42c6.556 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"
    ></path>
  </svg>
)

export default function JobDetailPage() {
  const params = useParams()
  const { user } = useUser()
  const { toast } = useToast()
  const [job, setJob] = useState<Job | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasApplied, setHasApplied] = useState(false)

  useEffect(() => {
    const foundJob = jobs.find((j) => j.id === params.id)
    setJob(foundJob || null)

    if (user) {
      const applications = JSON.parse(localStorage.getItem(`job_applications_${user.id}`) || "[]")
      setHasApplied(applications.some((app: JobApplication) => app.jobId === params.id))
    }

    setIsLoading(false)
  }, [params.id, user])

  const handleApply = () => {
    if (!user) {
      toast({
        title: "Error",
        description: "Please sign in to apply for jobs",
        variant: "destructive",
      })
      return
    }

    if (!job) return

    const applications = JSON.parse(localStorage.getItem(`job_applications_${user.id}`) || "[]")
    const newApplication: JobApplication = {
      id: uuidv4(),
      jobId: job.id,
      userId: user.id,
      status: "pending",
      appliedAt: new Date().toISOString(),
    }

    applications.push(newApplication)
    localStorage.setItem(`job_applications_${user.id}`, JSON.stringify(applications))
    setHasApplied(true)

    toast({
      title: "Application submitted",
      description: "Your application has been submitted successfully.",
    })
  }

  if (isLoading) return <JobDetailSkeleton />
  if (!job) return notFound()

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/jobs" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4">
        <ArrowLeft className="h-4 w-4" />
        Back to Jobs
      </Link>

      <Card className="max-w-4xl mx-auto">
        {job.imageUrl && (
          <div className="relative w-full h-64">
            <Image
              src={job.imageUrl || "/placeholder.svg"}
              alt={job.title}
              fill
              className="object-cover rounded-t-lg"
            />
          </div>
        )}
        <CardHeader>
          <CardTitle className="text-3xl">{job.title}</CardTitle>
          <CardDescription>{job.company}</CardDescription>

          <div className="flex flex-wrap gap-4 pt-4">
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4" />
              {job.location}
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Building className="h-4 w-4" />
              {job.type}
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4" />
              Posted {new Date(job.postedAt).toLocaleDateString()}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-gray-600">{job.description}</p>
          </div>

          <div className="flex gap-4">
            <Button onClick={handleApply} disabled={hasApplied} className={hasApplied ? "bg-green-600" : ""}>
              {hasApplied ? (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Applied
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4 mr-2" />
                  Apply Now
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
