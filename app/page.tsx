'use client'

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import {
  ChevronDown,
  ChevronUp,
  RefreshCw,
  RotateCw,
  Download,
  AlertCircle,
  Zap,
  Database,
  Bot,
  Plug,
  Shield,
  Loader2,
  TrendingUp,
  Lightbulb,
} from 'lucide-react'

// Agent IDs - Real IDs from orchestrator
const ESTIMATE_COORDINATOR_ID = '6943d4694f5531c6f3c73e26'
const ARCHITECTURE_ANALYZER_ID = '6943d45b4f5531c6f3c73e23'
const COST_CALCULATOR_ID = '6943d4623cc5fbe223b026b7'

// Types
interface Architecture {
  agents_count: number
  knowledge_bases: number
  tools: string[]
  rai_components: number
  estimated_monthly_sessions: number
  estimated_input_tokens?: number
  estimated_output_tokens?: number
  complexity_level: string
}

interface SetupCosts {
  agents: number
  knowledge_bases: number
  tools: number
  rai_components: number
  total_setup: number
}

interface MonthlyCosts {
  sessions: number
  tokens: number
  model_cost: number
  total_monthly: number
}

interface CostData {
  setup_costs: SetupCosts
  monthly_costs: MonthlyCosts
  optimization_tips: string[]
  cost_comparison?: {
    gpt4_1_monthly: number
    gpt4_mini_monthly: number
    gpt4_nano_monthly: number
  }
}

interface EstimateResult {
  architecture?: Architecture
  costs?: CostData
  summary?: string
}

interface LoadingState {
  isLoading: boolean
  stage?: 'analyzing' | 'calculating' | 'complete'
}

// Sample initial data
const SAMPLE_DATA: EstimateResult = {
  architecture: {
    agents_count: 2,
    knowledge_bases: 1,
    tools: ['Gmail'],
    rai_components: 1,
    estimated_monthly_sessions: 5000,
    estimated_input_tokens: 50000,
    estimated_output_tokens: 100000,
    complexity_level: 'medium',
  },
  costs: {
    setup_costs: {
      agents: 15,
      knowledge_bases: 20,
      tools: 10,
      rai_components: 15,
      total_setup: 60,
    },
    monthly_costs: {
      sessions: 250,
      tokens: 45,
      model_cost: 12,
      total_monthly: 307,
    },
    optimization_tips: [
      'Consider using GPT-4 Mini to reduce model costs by 50%',
      'Consolidate knowledge bases to reduce KB costs',
      'Optimize prompt engineering to reduce token usage by 20-30%',
    ],
    cost_comparison: {
      gpt4_1_monthly: 307,
      gpt4_mini_monthly: 205,
      gpt4_nano_monthly: 157,
    },
  },
  summary: 'A customer support automation solution will require 2 agents, 1 knowledge base, and Gmail integration, plus 1 RAI component. Estimated setup cost is $60, with monthly operational costs around $307.',
}

// Loading State Component
function LoadingOverlay({ stage }: { stage?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Loader2 className="h-10 w-10 animate-spin text-blue-600 mb-4" />
      <p className="text-gray-700 font-medium">
        {stage === 'analyzing'
          ? 'Analyzing architecture requirements...'
          : stage === 'calculating'
            ? 'Calculating costs...'
            : 'Processing your estimate...'}
      </p>
      <p className="text-gray-500 text-sm mt-2">This may take a moment</p>
    </div>
  )
}

// Architecture Breakdown Component
function ArchitectureBreakdown({ architecture }: { architecture?: Architecture }) {
  if (!architecture) return null

  return (
    <Card className="border-slate-200">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Bot className="h-5 w-5 text-blue-600" />
          Architecture Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-3">
          {/* Agents */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
            <div className="flex justify-center mb-2">
              <Bot className="h-6 w-6 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-blue-900">{architecture.agents_count}</div>
            <div className="text-xs text-blue-700 font-medium mt-1">Agents</div>
          </div>

          {/* Knowledge Bases */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <div className="flex justify-center mb-2">
              <Database className="h-6 w-6 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-green-900">{architecture.knowledge_bases}</div>
            <div className="text-xs text-green-700 font-medium mt-1">Knowledge Bases</div>
          </div>

          {/* Tools */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
            <div className="flex justify-center mb-2">
              <Plug className="h-6 w-6 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-purple-900">{architecture.tools.length}</div>
            <div className="text-xs text-purple-700 font-medium mt-1">Tools</div>
          </div>

          {/* RAI Components */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center">
            <div className="flex justify-center mb-2">
              <Shield className="h-6 w-6 text-orange-600" />
            </div>
            <div className="text-2xl font-bold text-orange-900">{architecture.rai_components}</div>
            <div className="text-xs text-orange-700 font-medium mt-1">RAI Components</div>
          </div>
        </div>

        {/* Tools List */}
        {architecture.tools.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-200">
            <p className="text-sm font-medium text-gray-700 mb-2">Integrated Tools:</p>
            <div className="flex flex-wrap gap-2">
              {architecture.tools.map((tool, idx) => (
                <Badge key={idx} variant="secondary" className="bg-slate-100">
                  {tool}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Complexity Level */}
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-gray-600">Complexity Level:</span>
          <Badge
            variant="outline"
            className={cn(
              'font-medium',
              architecture.complexity_level === 'high'
                ? 'bg-red-50 text-red-700 border-red-300'
                : architecture.complexity_level === 'medium'
                  ? 'bg-yellow-50 text-yellow-700 border-yellow-300'
                  : 'bg-green-50 text-green-700 border-green-300'
            )}
          >
            {architecture.complexity_level.charAt(0).toUpperCase() + architecture.complexity_level.slice(1)}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}

// Cost Breakdown Table Component
function CostTable({ costs }: { costs?: CostData }) {
  if (!costs) return null

  return (
    <Card className="border-slate-200">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-blue-600" />
          Cost Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Setup Costs */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <span className="text-sm">Setup Costs (One-Time)</span>
            </h3>
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className="font-semibold">Component</TableHead>
                  <TableHead className="text-right font-semibold">Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="border-b border-slate-200">
                  <TableCell className="text-gray-700">Agents Setup</TableCell>
                  <TableCell className="text-right font-mono text-gray-900">${costs.setup_costs.agents.toFixed(2)}</TableCell>
                </TableRow>
                <TableRow className="border-b border-slate-200 bg-slate-50/50">
                  <TableCell className="text-gray-700">Knowledge Bases</TableCell>
                  <TableCell className="text-right font-mono text-gray-900">${costs.setup_costs.knowledge_bases.toFixed(2)}</TableCell>
                </TableRow>
                <TableRow className="border-b border-slate-200">
                  <TableCell className="text-gray-700">Tool Integrations</TableCell>
                  <TableCell className="text-right font-mono text-gray-900">${costs.setup_costs.tools.toFixed(2)}</TableCell>
                </TableRow>
                <TableRow className="border-b border-slate-200 bg-slate-50/50">
                  <TableCell className="text-gray-700">RAI Components</TableCell>
                  <TableCell className="text-right font-mono text-gray-900">${costs.setup_costs.rai_components.toFixed(2)}</TableCell>
                </TableRow>
                <TableRow className="font-semibold bg-blue-50 hover:bg-blue-50">
                  <TableCell className="text-blue-900">Total Setup</TableCell>
                  <TableCell className="text-right font-mono text-blue-900">${costs.setup_costs.total_setup.toFixed(2)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          {/* Monthly Costs */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Monthly Costs (Recurring)</h3>
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className="font-semibold">Component</TableHead>
                  <TableHead className="text-right font-semibold">Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="border-b border-slate-200">
                  <TableCell className="text-gray-700">Session Costs</TableCell>
                  <TableCell className="text-right font-mono text-gray-900">${costs.monthly_costs.sessions.toFixed(2)}</TableCell>
                </TableRow>
                <TableRow className="border-b border-slate-200 bg-slate-50/50">
                  <TableCell className="text-gray-700">Token Consumption</TableCell>
                  <TableCell className="text-right font-mono text-gray-900">${costs.monthly_costs.tokens.toFixed(2)}</TableCell>
                </TableRow>
                <TableRow className="border-b border-slate-200">
                  <TableCell className="text-gray-700">Model Cost</TableCell>
                  <TableCell className="text-right font-mono text-gray-900">${costs.monthly_costs.model_cost.toFixed(2)}</TableCell>
                </TableRow>
                <TableRow className="font-semibold bg-green-50 hover:bg-green-50">
                  <TableCell className="text-green-900">Total Monthly</TableCell>
                  <TableCell className="text-right font-mono text-green-900">${costs.monthly_costs.total_monthly.toFixed(2)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          {/* Annual Projection */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-2">Projected Annual Cost</p>
            <p className="text-3xl font-bold text-blue-900">
              ${(costs.monthly_costs.total_monthly * 12).toFixed(2)}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              (${costs.setup_costs.total_setup.toFixed(2)} setup + {costs.monthly_costs.total_monthly.toFixed(2)} × 12 months)
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Optimization Tips Component
function OptimizationTips({ tips }: { tips?: string[] }) {
  if (!tips || tips.length === 0) return null

  const [isOpen, setIsOpen] = useState(false)

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="mt-6">
      <Card className="border-slate-200">
        <CollapsibleTrigger asChild>
          <button className="w-full">
            <CardHeader className="cursor-pointer hover:bg-slate-50 transition-colors">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-yellow-600" />
                  Optimization Tips
                </CardTitle>
                {isOpen ? (
                  <ChevronUp className="h-5 w-5 text-gray-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-gray-400" />
                )}
              </div>
            </CardHeader>
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent>
            <div className="space-y-3">
              {tips.map((tip, idx) => (
                <div key={idx} className="flex gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <Zap className="h-4 w-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-700">{tip}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

// Model Comparison Component
function ModelComparison({ comparison }: { comparison?: { gpt4_1_monthly: number; gpt4_mini_monthly: number; gpt4_nano_monthly: number } }) {
  if (!comparison) return null

  const savings_mini = comparison.gpt4_1_monthly - comparison.gpt4_mini_monthly
  const savings_nano = comparison.gpt4_1_monthly - comparison.gpt4_nano_monthly

  return (
    <Card className="border-slate-200 mt-6">
      <CardHeader>
        <CardTitle className="text-lg">Model Cost Comparison</CardTitle>
        <CardDescription>Monthly costs by model variant (GPT-4.1 baseline)</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 hover:bg-slate-50">
              <TableHead className="font-semibold">Model</TableHead>
              <TableHead className="text-right font-semibold">Monthly Cost</TableHead>
              <TableHead className="text-right font-semibold">Savings vs GPT-4.1</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow className="border-b border-slate-200">
              <TableCell className="text-gray-700 font-medium">GPT-4.1</TableCell>
              <TableCell className="text-right font-mono text-gray-900">${comparison.gpt4_1_monthly.toFixed(2)}</TableCell>
              <TableCell className="text-right font-mono text-gray-600">-</TableCell>
            </TableRow>
            <TableRow className="border-b border-slate-200 bg-slate-50/50">
              <TableCell className="text-gray-700 font-medium">GPT-4 Mini</TableCell>
              <TableCell className="text-right font-mono text-gray-900">${comparison.gpt4_mini_monthly.toFixed(2)}</TableCell>
              <TableCell className="text-right font-mono text-green-600">
                -${savings_mini.toFixed(2)} ({((savings_mini / comparison.gpt4_1_monthly) * 100).toFixed(1)}%)
              </TableCell>
            </TableRow>
            <TableRow className="border-b border-slate-200">
              <TableCell className="text-gray-700 font-medium">GPT-4 Nano</TableCell>
              <TableCell className="text-right font-mono text-gray-900">${comparison.gpt4_nano_monthly.toFixed(2)}</TableCell>
              <TableCell className="text-right font-mono text-green-600">
                -${savings_nano.toFixed(2)} ({((savings_nano / comparison.gpt4_1_monthly) * 100).toFixed(1)}%)
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

// Main Page Component
export default function HomePage() {
  const [problemStatement, setProblemStatement] = useState(SAMPLE_DATA.architecture ? 'Customer support chatbot with knowledge base and email integration' : '')
  const [monthlySessions, setMonthlySessions] = useState([5000])
  const [tokensPerSession, setTokensPerSession] = useState([5000])
  const [modelPreference, setModelPreference] = useState('gpt-4.1')
  const [loading, setLoading] = useState<LoadingState>({ isLoading: false })
  const [result, setResult] = useState<EstimateResult>(SAMPLE_DATA)
  const [error, setError] = useState<string | null>(null)
  const [showAssumptions, setShowAssumptions] = useState(false)

  const handleCalculate = useCallback(async () => {
    if (!problemStatement.trim()) {
      setError('Please describe your app idea')
      return
    }

    setLoading({ isLoading: true, stage: 'analyzing' })
    setError(null)

    try {
      const response = await fetch('/api/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: ESTIMATE_COORDINATOR_ID,
          message: `Problem Statement: ${problemStatement}\n\nAssumptions:\n- Monthly Sessions: ${monthlySessions[0]}\n- Tokens per Session: ${tokensPerSession[0]}\n- Model Preference: ${modelPreference}`,
          session_id: `calculator-${Date.now()}`,
        }),
      })

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`)
      }

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Failed to calculate estimate')
      }

      const estimateResult = data.response as EstimateResult
      setResult(estimateResult)
      setLoading({ isLoading: false })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      setLoading({ isLoading: false })
    }
  }, [problemStatement, monthlySessions, tokensPerSession, modelPreference])

  const handleReset = useCallback(() => {
    setProblemStatement('')
    setMonthlySessions([1000])
    setTokensPerSession([5000])
    setModelPreference('gpt-4.1')
    setResult(null)
    setError(null)
  }, [])

  const handleRecalculate = useCallback(() => {
    handleCalculate()
  }, [handleCalculate])

  const charCount = problemStatement.length

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Lyzr Credits Cost Calculator</h1>
          <p className="text-gray-600">Estimate the cost of your Lyzr agentic solution in seconds</p>
        </div>

        {/* Main Layout - 40/60 Split */}
        <div className="grid grid-cols-5 gap-6">
          {/* Left Panel - Input (40%) */}
          <div className="col-span-2">
            <div className="space-y-6 sticky top-8">
              {/* Problem Statement Card */}
              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Problem Statement</CardTitle>
                  <CardDescription>Describe what you want to build with Lyzr</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="problem" className="text-gray-700 font-medium">
                      Application Description
                    </Label>
                    <Textarea
                      id="problem"
                      placeholder="Describe your app idea... (e.g., AI chatbot for HR queries with document search)"
                      value={problemStatement}
                      onChange={(e) => setProblemStatement(e.target.value)}
                      className="min-h-28 resize-none border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                    />
                    <div className="flex justify-between items-center">
                      <p className="text-xs text-gray-500">{charCount} characters</p>
                      <p className={cn('text-xs font-medium', charCount > 0 ? 'text-green-600' : 'text-gray-400')}>
                        {charCount > 0 ? 'Ready to estimate' : 'Enter details to continue'}
                      </p>
                    </div>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <Alert className="bg-red-50 border-red-300">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <AlertDescription className="text-red-800 text-sm">{error}</AlertDescription>
                    </Alert>
                  )}

                  {/* Calculate Button */}
                  <Button
                    onClick={handleCalculate}
                    disabled={loading.isLoading || !problemStatement.trim()}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 h-10"
                  >
                    {loading.isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Calculating...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Calculate Estimate
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Assumptions Card */}
              <Collapsible open={showAssumptions} onOpenChange={setShowAssumptions} className="space-y-2">
                <Card className="border-slate-200 shadow-sm">
                  <CollapsibleTrigger asChild>
                    <button className="w-full">
                      <CardHeader className="cursor-pointer hover:bg-slate-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">Assumptions & Settings</CardTitle>
                          {showAssumptions ? (
                            <ChevronUp className="h-5 w-5 text-gray-400" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-gray-400" />
                          )}
                        </div>
                      </CardHeader>
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent asChild>
                    <CardContent className="space-y-6 pt-0">
                      {/* Monthly Sessions */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <Label className="text-gray-700 font-medium">Monthly Sessions</Label>
                          <span className="font-mono text-blue-600 font-semibold">{monthlySessions[0].toLocaleString()}</span>
                        </div>
                        <Slider
                          value={monthlySessions}
                          onValueChange={setMonthlySessions}
                          min={100}
                          max={10000}
                          step={100}
                          className="w-full"
                        />
                        <div className="flex justify-between text-xs text-gray-500 font-medium">
                          <span>100</span>
                          <span>10,000</span>
                        </div>
                      </div>

                      <Separator className="bg-slate-200" />

                      {/* Tokens Per Session */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <Label className="text-gray-700 font-medium">Avg Tokens/Session</Label>
                          <span className="font-mono text-blue-600 font-semibold">{tokensPerSession[0].toLocaleString()}</span>
                        </div>
                        <Slider
                          value={tokensPerSession}
                          onValueChange={setTokensPerSession}
                          min={1000}
                          max={100000}
                          step={1000}
                          className="w-full"
                        />
                        <div className="flex justify-between text-xs text-gray-500 font-medium">
                          <span>1K</span>
                          <span>100K</span>
                        </div>
                      </div>

                      <Separator className="bg-slate-200" />

                      {/* Model Preference */}
                      <div className="space-y-3">
                        <Label className="text-gray-700 font-medium">Model Preference</Label>
                        <Select value={modelPreference} onValueChange={setModelPreference}>
                          <SelectTrigger className="border-slate-200 focus:border-blue-500 focus:ring-blue-500">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="gpt-4.1">GPT-4.1 (Most Capable)</SelectItem>
                            <SelectItem value="gpt-4-mini">GPT-4 Mini (Balanced)</SelectItem>
                            <SelectItem value="gpt-4-nano">GPT-4 Nano (Most Affordable)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Separator className="bg-slate-200" />

                      {/* Secondary Actions */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          onClick={handleRecalculate}
                          disabled={loading.isLoading}
                          variant="outline"
                          className="flex-1 border-slate-300 text-gray-700 hover:bg-slate-50"
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Recalculate
                        </Button>
                        <Button
                          onClick={handleReset}
                          disabled={loading.isLoading}
                          variant="outline"
                          className="flex-1 border-slate-300 text-gray-700 hover:bg-slate-50"
                        >
                          <RotateCw className="h-4 w-4 mr-2" />
                          Reset
                        </Button>
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            </div>
          </div>

          {/* Right Panel - Results (60%) */}
          <div className="col-span-3">
            {loading.isLoading ? (
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="pt-12">
                  <LoadingOverlay stage={loading.stage} />
                </CardContent>
              </Card>
            ) : result && result.architecture && result.costs ? (
              <div className="space-y-6">
                {/* Summary Banner */}
                {result.summary && (
                  <Alert className="bg-blue-50 border-blue-300 border-2">
                    <Bot className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-blue-900 font-medium text-sm ml-2">{result.summary}</AlertDescription>
                  </Alert>
                )}

                {/* Architecture Breakdown */}
                <ArchitectureBreakdown architecture={result.architecture} />

                {/* Estimate Banner */}
                <Card className="border-slate-200 shadow-sm bg-gradient-to-r from-blue-600 to-blue-700 border-0">
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-3 gap-4 text-white">
                      <div>
                        <p className="text-blue-100 text-sm font-medium mb-1">Setup Costs</p>
                        <p className="text-3xl font-bold font-mono">${result.costs.setup_costs.total_setup.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-blue-100 text-sm font-medium mb-1">Monthly Cost</p>
                        <p className="text-3xl font-bold font-mono">${result.costs.monthly_costs.total_monthly.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-blue-100 text-sm font-medium mb-1">Annual Projection</p>
                        <p className="text-3xl font-bold font-mono">
                          ${(result.costs.setup_costs.total_setup + result.costs.monthly_costs.total_monthly * 12).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Cost Breakdown Table */}
                <CostTable costs={result.costs} />

                {/* Model Comparison */}
                {result.costs.cost_comparison && <ModelComparison comparison={result.costs.cost_comparison} />}

                {/* Optimization Tips */}
                <OptimizationTips tips={result.costs.optimization_tips} />

                {/* Export Button */}
                <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 h-10">
                  <Download className="h-4 w-4 mr-2" />
                  Export as PDF
                </Button>
              </div>
            ) : (
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="pt-12 pb-12">
                  <div className="text-center">
                    <Bot className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">Enter your app details and calculate to see estimates</p>
                    <p className="text-gray-400 text-sm mt-2">Sample data is shown by default</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
