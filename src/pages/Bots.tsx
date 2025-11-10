import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function Bots() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900">Bot Crawlers</h1>
        <p className="text-neutral-500 mt-1">Track which bots are crawling your content</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bot Activity</CardTitle>
          <CardDescription>Monitor AI bots, search engines, and other crawlers</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-neutral-600">No bot activity detected yet.</p>
        </CardContent>
      </Card>
    </div>
  );
}
