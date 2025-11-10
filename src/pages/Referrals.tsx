import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function Referrals() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900">Human Referrals</h1>
        <p className="text-neutral-500 mt-1">Analyze where your human traffic is coming from</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Referral Sources</CardTitle>
          <CardDescription>Track visitors from AI chats, search engines, and social media</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-neutral-600">No referral data available yet.</p>
        </CardContent>
      </Card>
    </div>
  );
}
