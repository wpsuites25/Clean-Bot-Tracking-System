import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function AICorrelation() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900">AI Traffic Correlation</h1>
        <p className="text-neutral-500 mt-1">See which content AI services are citing to users</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Correlation Analysis</CardTitle>
          <CardDescription>Links AI bot crawls with human clicks from AI chat interfaces</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-neutral-600">
            This feature correlates bot crawling activity with human referrals from AI platforms.
            Start collecting data to see insights.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
