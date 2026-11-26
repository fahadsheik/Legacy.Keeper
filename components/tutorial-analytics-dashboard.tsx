"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Clock, 
  Download, 
  RefreshCw,
  CheckCircle,
  XCircle,
  Play
} from 'lucide-react'
import { useTutorialAnalytics, TutorialMetrics } from './tutorial-analytics'

interface TutorialAnalyticsDashboardProps {
  initialMetrics: TutorialMetrics | null
  initialCompletionRates: Record<string, number>
}

export function TutorialAnalyticsDashboard({ 
  initialMetrics, 
  initialCompletionRates 
}: TutorialAnalyticsDashboardProps) {
  const [metrics, setMetrics] = useState<TutorialMetrics | null>(initialMetrics)
  const [completionRates, setCompletionRates] = useState<Record<string, number>>(initialCompletionRates)
  const [isLoading, setIsLoading] = useState(false)
  const analytics = useTutorialAnalytics()

  const loadAnalytics = () => {
    setIsLoading(true)
    try {
      const metricsData = analytics.getMetrics()
      const completionData = analytics.getCompletionRates()
      
      setMetrics(metricsData)
      setCompletionRates(completionData)
    } catch (error) {
      console.error('Failed to load analytics:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleExportData = () => {
    const data = analytics.exportData()
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tutorial-analytics-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all analytics data? This action cannot be undone.')) {
      analytics.clearData()
      loadAnalytics()
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Tutorial Analytics</h2>
          <div className="animate-spin">
            <RefreshCw className="h-5 w-5" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!metrics) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Analytics Data</h3>
        <p className="text-gray-500">Start using tutorials to see analytics data here.</p>
      </div>
    )
  }

  const formatTime = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000)
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}m ${remainingSeconds}s`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Tutorial Analytics</h2>
          <p className="text-gray-600">Monitor tutorial usage and user engagement</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadAnalytics}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportData}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="destructive" size="sm" onClick={handleClearData}>
            Clear Data
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Tutorials</p>
                <h3 className="text-2xl font-bold">{metrics.totalTutorials}</h3>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Play className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Completed</p>
                <h3 className="text-2xl font-bold text-green-600">{metrics.completedTutorials}</h3>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Skipped</p>
                <h3 className="text-2xl font-bold text-red-600">{metrics.skippedTutorials}</h3>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Avg. Time</p>
                <h3 className="text-2xl font-bold">{formatTime(metrics.averageCompletionTime)}</h3>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="completion-rates" className="space-y-4">
        <TabsList>
          <TabsTrigger value="completion-rates">Completion Rates</TabsTrigger>
          <TabsTrigger value="popular-tutorials">Popular Tutorials</TabsTrigger>
          <TabsTrigger value="user-engagement">User Engagement</TabsTrigger>
        </TabsList>

        <TabsContent value="completion-rates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Tutorial Completion Rates by Page</CardTitle>
              <CardDescription>
                Percentage of users who complete tutorials on each page
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(completionRates)
                  .sort(([,a], [,b]) => b - a)
                  .map(([route, rate]) => (
                    <div key={route} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{route}</span>
                        <Badge variant={rate >= 70 ? "default" : rate >= 40 ? "secondary" : "destructive"}>
                          {rate.toFixed(1)}%
                        </Badge>
                      </div>
                      <Progress value={rate} className="h-2" />
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="popular-tutorials" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  Most Popular Tutorials
                </CardTitle>
                <CardDescription>
                  Tutorials with the highest completion rates
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {metrics.mostPopularTutorials.slice(0, 5).map((route, index) => (
                    <div key={route} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{index + 1}</Badge>
                        <span className="text-sm">{route}</span>
                      </div>
                      <Badge variant="default">
                        {completionRates[route]?.toFixed(1) || 0}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <XCircle className="h-5 w-5 text-red-600" />
                  Needs Improvement
                </CardTitle>
                <CardDescription>
                  Tutorials with lower completion rates
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {metrics.leastCompletedTutorials.slice(0, 5).map((route, index) => (
                    <div key={route} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{index + 1}</Badge>
                        <span className="text-sm">{route}</span>
                      </div>
                      <Badge variant="destructive">
                        {completionRates[route]?.toFixed(1) || 0}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="user-engagement" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  New Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">
                  {metrics.userEngagement.newUsers}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Users who started tutorials
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RefreshCw className="h-5 w-5 text-green-600" />
                  Returning Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {metrics.userEngagement.returningUsers}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Users with multiple sessions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                  Overall Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">
                  {metrics.userEngagement.completionRate.toFixed(1)}%
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Global completion rate
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}